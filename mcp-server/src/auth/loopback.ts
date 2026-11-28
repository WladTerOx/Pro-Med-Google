import type { Request } from 'express';

export const isLoopbackRequest = (req: Request): boolean => {
  const ip = req.ip || req.socket.remoteAddress || '';
  const forwardedFor = req.headers['x-forwarded-for'];
  
  // If request comes directly from localhost / loopback interfaces
  if (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') {
    // Check if x-forwarded-for wasn't set by remote client
    if (!forwardedFor) {
      return true;
    }
  }
  return false;
};
