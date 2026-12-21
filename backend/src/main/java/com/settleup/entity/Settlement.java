package com.settleup.entity;
import com.settleup.enums.SettlementPaymentMethod;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.UUID;

@Entity @Table(name="settlements")
public class Settlement {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="group_id",nullable=false) private ExpenseGroup group;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="paid_by",nullable=false) private User paidBy;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="received_by",nullable=false) private User receivedBy;
    @Column(nullable=false,precision=12,scale=2) private BigDecimal amount;
    private LocalDate paymentDate;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private SettlementPaymentMethod paymentMethod;
    private String transactionReference;
    @Column(length=2000) private String notes;
    private LocalDateTime createdAt=LocalDateTime.now();
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public ExpenseGroup getGroup(){return group;} public void setGroup(ExpenseGroup v){group=v;}
    public User getPaidBy(){return paidBy;} public void setPaidBy(User v){paidBy=v;}
    public User getReceivedBy(){return receivedBy;} public void setReceivedBy(User v){receivedBy=v;}
    public BigDecimal getAmount(){return amount;} public void setAmount(BigDecimal v){amount=v;}
    public LocalDate getPaymentDate(){return paymentDate;} public void setPaymentDate(LocalDate v){paymentDate=v;}
    public SettlementPaymentMethod getPaymentMethod(){return paymentMethod;} public void setPaymentMethod(SettlementPaymentMethod v){paymentMethod=v;}
    public String getTransactionReference(){return transactionReference;} public void setTransactionReference(String v){transactionReference=v;}
    public String getNotes(){return notes;} public void setNotes(String v){notes=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
}
