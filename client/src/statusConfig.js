export const STATUS_CONFIG = Object.freeze({
  offline: {
    title: "You're offline",
    message: 'Check your internet connection, then try again. Your work on this page is still here.',
    actionLabel: 'Try again',
    pose: 'concerned',
    icon: 'offline',
    live: 'assertive',
  },
  server_error: {
    title: "We're having trouble reaching Websters",
    message: 'The service is temporarily unavailable. Please try again in a moment.',
    actionLabel: 'Try again',
    pose: 'apologetic',
    icon: 'server',
    live: 'assertive',
  },
  maintenance: {
    title: "We're doing some maintenance",
    message: 'Some services may be unavailable while we make improvements. Please check back soon.',
    actionLabel: 'Got it',
    pose: 'reassuring',
    icon: 'maintenance',
    live: 'polite',
  },
  critical_error: {
    title: 'Something went wrong',
    message: 'This part of the site ran into a problem. You can try again without leaving the page.',
    actionLabel: 'Try again',
    pose: 'serious',
    icon: 'critical',
    live: 'assertive',
  },
  warning: {
    title: 'Please check this',
    message: 'Review the information and try again.',
    actionLabel: null,
    pose: 'concerned',
    icon: 'warning',
    live: 'polite',
  },
  information: {
    title: 'Good to know',
    message: 'Here is some information to help you continue.',
    actionLabel: 'Got it',
    pose: 'reassuring',
    icon: 'information',
    live: 'polite',
  },
});

export function getStatusConfig(type) {
  return STATUS_CONFIG[type] || STATUS_CONFIG.information;
}
