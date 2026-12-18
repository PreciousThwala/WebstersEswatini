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
  if (!message || message.length > 240 || /(?:\n\s*at\s|Traceback|stack trace|(?:TypeError|ReferenceError|SyntaxError):|SQLITE_|ECONN|ENOENT|EACCES|node:internal|internal server error)/i.test(message)) return '';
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
    return { type: 'information', message: 'That request was interrupted. You can try again when ready.', retry };
  }
  if (error instanceof TypeError || !(error instanceof Error)) {
    logTechnicalError('Unexpected application failure', error);
    return {
      type: 'critical_error',
      message: 'Something unexpected happened. Please try again.',
      retry,
    };
  }
  return { type: 'warning', message: safeApiMessage(error.message) || fallback };
}

export async function jsonRequest(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (error?.name === 'AbortError') {
      throw new AppStatusError('information', 'The request was interrupted. Please try again.', { cause: error });
    }
    logTechnicalError(url.split('?')[0], error);
    throw new AppStatusError(
      offline ? 'offline' : 'server_error',
      offline
        ? 'Check your internet connection, then try again. Your information on this page is still here.'
        : 'The Websters service could not be reached. Please try again in a moment.',
      { retryable: true, cause: error },
    );
  }
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.toLowerCase().includes('application/json');
  let data = null;
  if (isJson) {
    try {
      data = await response.json();
    } catch (error) {
      logTechnicalError(url.split('?')[0], error, response.status);
      throw new AppStatusError('server_error', 'Websters returned an unexpected response. Please try again.', {
        retryable: true,
        statusCode: response.status,
        cause: error,
      });
    }
  }
  const maintenance = response.status === 503
    && (response.headers.get('x-maintenance') === 'true' || data?.code === 'MAINTENANCE' || data?.maintenance === true);
  if (maintenance) {
    throw new AppStatusError('maintenance', 'Websters is undergoing planned maintenance. Please check back soon.', {
      statusCode: response.status,
    });
  }
  if (!isJson) {
    const unexpectedApiResponse = response.status === 404 || response.status >= 500 || response.ok;
    const type = unexpectedApiResponse ? 'server_error' : 'warning';
    const message = unexpectedApiResponse
      ? 'Websters returned an unexpected response. Please try again in a moment.'
      : 'The request could not be completed. Please review the information and try again.';
    if (unexpectedApiResponse) logTechnicalError(url.split('?')[0], new Error('Non-JSON API response'), response.status);
    throw new AppStatusError(type, message, {
      retryable: response.status >= 500 || response.status === 404 || response.ok,
      statusCode: response.status,
    });
  }
  if (!response.ok) {
    if (response.status >= 500) {
      logTechnicalError(url.split('?')[0], new Error('Websters API server error'), response.status);
      throw new AppStatusError('server_error', 'The Websters service is temporarily unavailable. Please try again in a moment.', {
        retryable: true,
        statusCode: response.status,
      });
    }
    throw new AppStatusError(
      'warning',
      safeApiMessage(data?.error) || 'The request could not be completed. Please review the information and try again.',
      { statusCode: response.status },
    );
  }
  if (data?.code === 'MAINTENANCE' || data?.maintenance === true) {
    throw new AppStatusError('maintenance', 'Websters is undergoing planned maintenance. Please check back soon.');
  }
  return data;
}

export const api = (path, opts) => jsonRequest(`/api${path}`, opts);
export const money = (n) => `E${Number(n || 0).toFixed(2)}`;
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

export const adminApi = (token, path, opts = {}) => jsonRequest(`/api/admin${path}`, {
  ...opts,
  headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${token}`, ...opts.headers },
});
