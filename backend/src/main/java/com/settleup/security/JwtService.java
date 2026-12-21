package com.settleup.security;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class JwtService {
 private final SecretKey key; private final long expirationSeconds;
 public JwtService(@Value("${app.jwt.secret}") String secret,@Value("${app.jwt.expiration-seconds:3600}") long expirationSeconds){
  this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)); this.expirationSeconds=expirationSeconds;
 }
 public String generate(UUID userId,String email){
  Date now=new Date(); Date exp=new Date(now.getTime()+expirationSeconds*1000);
  return Jwts.builder().subject(userId.toString()).claim("email",email).issuedAt(now).expiration(exp).signWith(key).compact();
 }
 public UUID extractUserId(String token){return UUID.fromString(parse(token).getPayload().getSubject());}
 public boolean valid(String token){try{parse(token);return true;}catch(JwtException|IllegalArgumentException e){return false;}}
 private Jws<Claims> parse(String token){return Jwts.parser().verifyWith(key).build().parseSignedClaims(token);}
 public long getExpirationSeconds(){return expirationSeconds;}
}
