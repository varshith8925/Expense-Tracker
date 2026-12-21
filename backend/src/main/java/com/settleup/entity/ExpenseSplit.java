package com.settleup.entity;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity @Table(name="expense_splits",uniqueConstraints=@UniqueConstraint(columnNames={"expense_id","user_id"}))
public class ExpenseSplit {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="expense_id",nullable=false) private Expense expense;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @Column(nullable=false,precision=12,scale=2) private BigDecimal shareAmount;
    @Column(precision=7,scale=2) private BigDecimal percentage;
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public Expense getExpense(){return expense;} public void setExpense(Expense v){expense=v;}
    public User getUser(){return user;} public void setUser(User v){user=v;}
    public BigDecimal getShareAmount(){return shareAmount;} public void setShareAmount(BigDecimal v){shareAmount=v;}
    public BigDecimal getPercentage(){return percentage;} public void setPercentage(BigDecimal v){percentage=v;}
}
