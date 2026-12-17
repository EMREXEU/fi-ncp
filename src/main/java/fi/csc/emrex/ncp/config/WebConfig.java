package fi.csc.emrex.ncp.config;

import fi.csc.emrex.ncp.controller.SessionExpiredInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

  private final SessionExpiredInterceptor sessionExpiredInterceptor;

  public WebConfig(SessionExpiredInterceptor sessionExpiredInterceptor) {
    this.sessionExpiredInterceptor = sessionExpiredInterceptor;
  }

  @Override
  public void addInterceptors(InterceptorRegistry registry) {
    // Only the steps that need the session started by /ncp_entry. /ncp_entry itself must not be
    // checked: a user coming from the calling service may still have an old session cookie.
    registry.addInterceptor(sessionExpiredInterceptor)
        .addPathPatterns("/api/courses", "/api/review");
  }
}
