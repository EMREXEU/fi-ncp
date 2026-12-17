package fi.csc.emrex.ncp.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import fi.csc.emrex.ncp.exception.SessionExpiredException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class SessionExpiredInterceptorTest {

  private final SessionExpiredInterceptor interceptor = new SessionExpiredInterceptor();

  @Test
  void firstVisitWithoutSessionCookieIsAllowed() throws Exception {
    MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/courses");
    MockHttpServletResponse response = new MockHttpServletResponse();

    assertTrue(interceptor.preHandle(request, response, null));
    assertNull(request.getSession(false));
  }

  @Test
  void validSessionIsAllowed() throws Exception {
    MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/review");
    request.setRequestedSessionId("abc");
    request.setRequestedSessionIdValid(true);

    assertTrue(interceptor.preHandle(request, new MockHttpServletResponse(), null));
  }

  @Test
  void expiredSessionIsRejectedAndNewSessionIssued() throws Exception {
    MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/review");
    request.setRequestedSessionId("abc");
    request.setRequestedSessionIdValid(false);
    MockHttpServletResponse response = new MockHttpServletResponse();

    assertFalse(interceptor.preHandle(request, response, null));
    assertEquals(401, response.getStatus());
    assertEquals(SessionExpiredException.CODE, response.getContentAsString());
    assertNotNull(request.getSession(false));
  }
}
