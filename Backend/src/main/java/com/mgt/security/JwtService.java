package com.mgt.security;
import io.jsonwebtoken.*;import io.jsonwebtoken.security.Keys;import org.springframework.beans.factory.annotation.Value;import org.springframework.stereotype.Service;import javax.crypto.SecretKey;import java.nio.charset.StandardCharsets;import java.util.*;
@Service public class JwtService{
 private final SecretKey key; private final long ttl;
 public JwtService(@Value("${app.jwt.secret:change-this-secret-key-to-at-least-32-characters-long}") String s,@Value("${app.jwt.ttl-ms:86400000}") long ttl){this.key=Keys.hmacShaKeyFor(s.getBytes(StandardCharsets.UTF_8));this.ttl=ttl;}
 public String create(Integer id,String email,String role){return Jwts.builder().subject(email).claim("uid",id).claim("role",role).issuedAt(new Date()).expiration(new Date(System.currentTimeMillis()+ttl)).signWith(key).compact();}
 public Claims parse(String token){return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();}
 public long ttl(){return ttl;}
}
