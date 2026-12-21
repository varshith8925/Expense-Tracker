package com.settleup.service;
import com.settleup.dto.request.Requests.*;
import com.settleup.entity.*;
import com.settleup.enums.UserRole;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class AuthService {
 private final UserRepository users; private final PasswordEncoder password; private final JwtService jwt; private final WalletRepository wallets;
 public AuthService(UserRepository users,PasswordEncoder password,JwtService jwt,WalletRepository wallets){this.users=users;this.password=password;this.jwt=jwt;this.wallets=wallets;}
 @Transactional
 public Map<String,Object> register(RegisterRequest r){
  if(users.findByEmailIgnoreCase(r.email()).isPresent()) throw ApiException.conflict("Email already registered");
  User u=new User();u.setFullName(r.fullName().trim());u.setEmail(r.email().trim().toLowerCase(Locale.ROOT));u.setPassword(password.encode(r.password()));u.setRole(users.count()==0?UserRole.ADMIN:UserRole.USER);users.save(u);
  Wallet w=new Wallet();w.setUser(u);w.setBalance(java.math.BigDecimal.ZERO.setScale(2));wallets.save(w);
  return Map.of("userId",u.getId().toString(),"fullName",u.getFullName(),"email",u.getEmail(),"createdAt",u.getCreatedAt());
 }
 public Map<String,Object> login(LoginRequest r){
  User u=users.findByEmailIgnoreCase(r.email()).orElseThrow(()->ApiException.unauthorized("Invalid email or password"));
  if(!password.matches(r.password(),u.getPassword())) throw ApiException.unauthorized("Invalid email or password");
  promoteEarliestAccount(u);
  String token=jwt.generate(u.getId(),u.getEmail());
  Map<String,Object> user=new LinkedHashMap<>();
  user.put("id",u.getId().toString());user.put("fullName",u.getFullName());user.put("email",u.getEmail());user.put("role",u.getRole().name());
  return Map.of("accessToken",token,"tokenType","Bearer","expiresIn",jwt.getExpirationSeconds(),"user",user);
 }
 public Map<String,Object> me(UUID id){User u=users.findById(id).orElseThrow(()->ApiException.unauthorized("Unauthorized"));promoteEarliestAccount(u);return user(u);}
 private void promoteEarliestAccount(User u){
  users.findAll().stream().min(Comparator.comparing(User::getCreatedAt)).ifPresent(first->{if(first.getId().equals(u.getId())&&u.getRole()!=UserRole.ADMIN){u.setRole(UserRole.ADMIN);users.save(u);}});
 }
 @Transactional public Map<String,Object> update(UUID id,UpdateProfileRequest r){User u=users.findById(id).orElseThrow();u.setFullName(r.fullName().trim());users.save(u);return user(u);}
 @Transactional public void changePassword(UUID id,ChangePasswordRequest r){User u=users.findById(id).orElseThrow();if(!password.matches(r.currentPassword(),u.getPassword()))throw ApiException.badRequest("Current password is incorrect");u.setPassword(password.encode(r.newPassword()));users.save(u);}
 private Map<String,Object> user(User u){Map<String,Object> m=new LinkedHashMap<>();m.put("id",u.getId().toString());m.put("fullName",u.getFullName());m.put("email",u.getEmail());m.put("role",u.getRole().name());m.put("createdAt",u.getCreatedAt());return m;}
}
