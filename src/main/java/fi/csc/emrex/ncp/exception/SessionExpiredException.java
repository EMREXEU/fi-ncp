package fi.csc.emrex.ncp.exception;

/**
 * Thrown when data that an earlier step stored in the HTTP session is missing,
 * typically because the session has expired.
 */
public class SessionExpiredException extends NcpException {

  public static final String CODE = "SESSION_EXPIRED";

  public SessionExpiredException(String message) {
    super(message);
  }
}
