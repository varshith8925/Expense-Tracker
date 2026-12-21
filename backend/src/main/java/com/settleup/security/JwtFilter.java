package com.settleup.security;
import com.settleup.entity.User;
import com.settleup.repository.UserRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Component
public class JwtFilter extends OncePerRequestFilter {
 private final JwtService jwt; private final UserRepository users;
 public JwtFilter(JwtService jwt,UserRepository users){this.jwt=jwt;this.users=users;}
 @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException,IOException{
  String auth=req.getHeader("Authorization");
  if(auth!=null && auth.startsWith("Bearer ")){
   String token=auth.substring(7);
   if(jwt.valid(token)){
    try{
     User user=users.findById(jwt.extractUserId(token)).orElse(null);
     if(user!=null){
      var authorities=List.of(new SimpleGrantedAuthority("ROLE_"+user.getRole().name()));
      var authentication=new UsernamePasswordAuthenticationToken(user.getId().toString(),null,authorities);
      SecurityContextHolder.getContext().setAuthentication(authentication);
     }
    }catch(Exception ignored){}
   }
  }
  chain.doFilter(req,res);
 }
}
