
import { handleLocalApi } from './localBackend.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const IS_PRODUCTION = import.meta.env.PROD;

export class AppStatusError extends Error {
  constructor(type, userMessage, { retryable = false, statusCode = null, cause = null } = {}) {
    super(userMessage);
    this.name = 'AppStatusError';
    this.type = type;
    this.userMessage = userMessage;
    this.retryable = retryable;
    this.statusCode = statusCode;
    this.cause = cause;
  }
}

export function logTechnicalError(context, error, statusCode) {
  console.error('[Websters]', {
    context,
    statusCode: statusCode || undefined,
    errorName: error?.name || 'UnknownError',
    detail: error?.message || String(error),
  });
}

export function safeApiMessage(value) {
  if (typeof value !== 'string') return '';
  const message = value.trim();

  if (
    !message ||
    message.length > 240 ||
    /(?:\n\s*at\s|Traceback|stack trace|(?:TypeError|ReferenceError|SyntaxError):|SQLITE_|ECONN|ENOENT|EACCES|node:internal|internal server error)/i.test(message)
  ) return '';

  return message;
}

export function statusFromError(error, fallback, retry) {
  if (error instanceof AppStatusError) {
    return {
      type: error.type,
      message: error.userMessage || fallback,
      statusCode: error.statusCode,
      retry: error.retryable ? retry : undefined,
    };
  }

  if (error?.name === 'AbortError') {
    return {
      type: 'information',
      message: 'That request was interrupted. You can try again when ready.',
      retry,
    };
  }

  if (error instanceof TypeError || !(error instanceof Error)) {
    logTechnicalError('Unexpected application failure', error);

    return {
      type: 'critical_error',
      message: 'Something unexpected happened. Please try again.',
      retry,
    };
  }

  return {
    type: 'warning',
    message: safeApiMessage(error.message) || fallback,
  };
}

async function standaloneRequest(url, options = {}) {
  try {
    return await handleLocalApi(url, options);
  } catch (error) {
    if (error?.error) {
      throw new AppStatusError(
        error.status >= 500 ? 'server_error' : 'warning',
        error.error,
        { statusCode: error.status || 400 }
      );
    }

    throw error;
  }
}

async function fallbackToStandalone(url, options, originalError) {
  if (url.startsWith('/api')) {
    try {
      return await standaloneRequest(url, options);
    } catch (localError) {
      logTechnicalError('Standalone API fallback failed', localError);
      throw originalError;
    }
  }

  throw originalError;
}

export async function jsonRequest(url, options = {}) {

  // Vercel production without a configured backend:
  // use the browser database directly.
  if (IS_PRODUCTION && !API_BASE_URL && url.startsWith('/api')) {
    return standaloneRequest(url, options);
  }

  const requestUrl = API_BASE_URL
    ? `${API_BASE_URL}${url}`
    : url;

  let response;

  try {
    response = await fetch(requestUrl, options);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new AppStatusError(
        'information',
        'The request was interrupted. Please try again.',
        { cause: error }
      );
    }

    return fallbackToStandalone(
      url,
      options,
      new AppStatusError(
        'server_error',
        'The Websters service could not be reached.',
        { retryable: true, cause: error }
      )
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.toLowerCase().includes('application/json');

  let data = null;

  if (isJson) {
    try {
      data = await response.json();
    } catch (error) {
      return fallbackToStandalone(
        url,
        options,
        new AppStatusError(
          'server_error',
          'Websters returned an unexpected response.',
          { retryable: true, statusCode: response.status, cause: error }
        )
      );
    }
  }

  const maintenance = response.status === 503 &&
    (
      response.headers.get('x-maintenance') === 'true' ||
      data?.code === 'MAINTENANCE' ||
      data?.maintenance === true
    );

  if (maintenance) {
    throw new AppStatusError(
      'maintenance',
      'Websters is undergoing planned maintenance. Please check back soon.',
      { statusCode: response.status }
    );
  }

  // Static hosting or missing API route.
  if (!isJson) {
    return fallbackToStandalone(
      url,
      options,
      new AppStatusError(
        'server_error',
        'Websters returned an unexpected response.',
        { retryable: true, statusCode: response.status }
      )
    );
  }

  if (!response.ok) {
    if (response.status >= 500) {
      return fallbackToStandalone(
        url,
        options,
        new AppStatusError(
          'server_error',
          'The Websters service is temporarily unavailable.',
          { retryable: true, statusCode: response.status }
        )
      );
    }

    throw new AppStatusError(
      'warning',
      safeApiMessage(data?.error) ||
      'The request could not be completed. Please review the information.',
      { statusCode: response.status }
    );
  }

  if (data?.code === 'MAINTENANCE' || data?.maintenance === true) {
    throw new AppStatusError(
      'maintenance',
      'Websters is undergoing planned maintenance.'
    );
  }

  return data;
}

export const api = (path, opts) =>
  jsonRequest(`/api${path}`, opts);

export const money = (n) =>
  `E${Number(n || 0).toFixed(2)}`;

export const reservationStatusLabel = (status) => ({
  pending: 'Pending',
  approved: 'Approved',
  declined: 'Declined',
  cancelled: 'Cancelled',
  expired: 'Expired',
  collected: 'Collected',
  delivered: 'Delivered',
}[status] || status);

export const paymentStatusLabel = (status) => ({
  awaiting_payment: 'Awaiting Payment',
  proof_submitted: 'Proof Submitted',
  verified: 'Verified',
  rejected: 'Rejected',
}[status] || status);

export const adminApi = (token, path, opts = {}) =>
  jsonRequest(`/api/admin${path}`, {
    ...opts,
    headers: {
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...opts.headers,
    },
  });
