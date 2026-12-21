package com.settleup.entity;
import com.settleup.enums.*;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="wallet_transactions",uniqueConstraints=@UniqueConstraint(columnNames="idempotency_key"))
public class WalletTransaction {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="sender_wallet_id") private Wallet senderWallet;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="receiver_wallet_id",nullable=false) private Wallet receiverWallet;
    @Column(nullable=false,precision=12,scale=2) private BigDecimal amount;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private WalletTransactionType type;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private WalletTransactionStatus status;
    @Column(name="idempotency_key",nullable=false) private String idempotencyKey;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="group_id") private ExpenseGroup group;
    private LocalDateTime createdAt=LocalDateTime.now();
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public Wallet getSenderWallet(){return senderWallet;} public void setSenderWallet(Wallet v){senderWallet=v;}
    public Wallet getReceiverWallet(){return receiverWallet;} public void setReceiverWallet(Wallet v){receiverWallet=v;}
    public BigDecimal getAmount(){return amount;} public void setAmount(BigDecimal v){amount=v;}
    public WalletTransactionType getType(){return type;} public void setType(WalletTransactionType v){type=v;}
    public WalletTransactionStatus getStatus(){return status;} public void setStatus(WalletTransactionStatus v){status=v;}
    public String getIdempotencyKey(){return idempotencyKey;} public void setIdempotencyKey(String v){idempotencyKey=v;}
    public ExpenseGroup getGroup(){return group;} public void setGroup(ExpenseGroup v){group=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
}
