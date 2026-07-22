package com.mgt.security;
import org.springframework.context.annotation.*;import org.springframework.http.HttpMethod;import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;import org.springframework.security.config.annotation.web.builders.HttpSecurity;import org.springframework.security.config.http.SessionCreationPolicy;import org.springframework.security.web.SecurityFilterChain;import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
@Configuration @EnableMethodSecurity public class SecurityConfig{
 @Bean SecurityFilterChain chain(HttpSecurity h,JwtFilter f)throws Exception{return h.csrf(c->c.disable()).cors(c->{}).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authorizeHttpRequests(a->a
 .requestMatchers("/api/auth/**","/api/health","/uploads/**").permitAll()
 .requestMatchers("/api/users/**","/api/settings/**","/api/audit/**","/api/notifications/**").hasRole("ADMIN")
 .requestMatchers(HttpMethod.POST,"/api/events/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.PUT,"/api/events/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.DELETE,"/api/events/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers("/api/reports/**","/api/checkin/**","/api/operations/**","/api/smart-records/**","/api/advanced/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers("/api/finance/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.GET,"/api/payments/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.POST,"/api/vendors/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.PUT,"/api/vendors/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.PATCH,"/api/vendors/**").hasAnyRole("ADMIN","ORGANIZER")
 .requestMatchers(HttpMethod.DELETE,"/api/vendors/**").hasRole("ADMIN")
 .anyRequest().authenticated()).addFilterBefore(f,UsernamePasswordAuthenticationFilter.class).build();}
}
