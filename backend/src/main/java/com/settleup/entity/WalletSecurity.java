package com.settleup.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="wallet_security")
public class WalletSecurity {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false,unique=true) private User user;
    @Column(nullable=false) private String pinHash;
    @Column(nullable=false) private Integer failedAttempts=0;
    private LocalDateTime lockedUntil;
    private LocalDateTime updatedAt=LocalDateTime.now();
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public User getUser(){return user;} public void setUser(User v){user=v;}
    public String getPinHash(){return pinHash;} public void setPinHash(String v){pinHash=v;}
    public Integer getFailedAttempts(){return failedAttempts;} public void setFailedAttempts(Integer v){failedAttempts=v;}
    public LocalDateTime getLockedUntil(){return lockedUntil;} public void setLockedUntil(LocalDateTime v){lockedUntil=v;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public void setUpdatedAt(LocalDateTime v){updatedAt=v;}
}
