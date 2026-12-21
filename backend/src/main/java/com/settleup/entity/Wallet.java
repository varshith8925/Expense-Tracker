package com.settleup.entity;
import com.settleup.enums.WalletStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="wallets")
public class Wallet {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false,unique=true) private User user;
    @Column(nullable=false,precision=12,scale=2) private BigDecimal balance=BigDecimal.ZERO.setScale(2);
    @Column(nullable=false) private String currency="INR";
    @Enumerated(EnumType.STRING) @Column(nullable=false) private WalletStatus status=WalletStatus.ACTIVE;
    private LocalDateTime createdAt=LocalDateTime.now(); private LocalDateTime updatedAt=LocalDateTime.now();
    @PreUpdate void preUpdate(){updatedAt=LocalDateTime.now();}
    @Version private long version;
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public User getUser(){return user;} public void setUser(User v){user=v;}
    public BigDecimal getBalance(){return balance;} public void setBalance(BigDecimal v){balance=v;}
    public String getCurrency(){return currency;} public void setCurrency(String v){currency=v;}
    public WalletStatus getStatus(){return status;} public void setStatus(WalletStatus v){status=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public void setUpdatedAt(LocalDateTime v){updatedAt=v;}
    public long getVersion(){return version;} public void setVersion(long v){version=v;}
}
