package fi.csc.emrex.ncp.controller;

import fi.csc.emrex.ncp.exception.SessionExpiredException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Rejects requests whose session has expired with 401 SESSION_EXPIRED.
 *
 * <p>HttpServletRequest.getSession() silently replaces an expired session with a new, empty
 * one, which loses the sessionId and returnUrl stored by /ncp_entry. An expired session is
 * one the browser still sends a cookie for but that no longer exists on the server; a request
 * without a session cookie is a first visit and is let through.
 */
@Slf4j
@Component
public class SessionExpiredInterceptor implements HandlerInterceptor {

  @Override
  public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
      throws Exception {
    if (request.getRequestedSessionId() == null || request.isRequestedSessionIdValid()) {
      return true;
    }

    log.warn("Session expired: {}", request.getRequestURI());
    // Issue a new session cookie so that starting over does not hit the expired session again.
    request.getSession(true);

    response.setStatus(HttpStatus.UNAUTHORIZED.value());
    response.setContentType(MediaType.TEXT_PLAIN_VALUE);
    response.setCharacterEncoding(StandardCharsets.UTF_8.name());
    response.getWriter().write(SessionExpiredException.CODE);
    return false;
  }
}
