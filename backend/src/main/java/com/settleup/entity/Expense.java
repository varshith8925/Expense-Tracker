package com.settleup.entity;
import com.settleup.enums.*;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Entity @Table(name="expenses")
public class Expense {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="group_id",nullable=false) private ExpenseGroup group;
    @Column(nullable=false) private String title;
    @Column(length=2000) private String description;
    @Column(nullable=false,precision=12,scale=2) private BigDecimal totalAmount;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="paid_by",nullable=false) private User paidBy;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private SplitType splitType;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private ExpenseCategory category;
    private LocalDate expenseDate;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="created_by",nullable=false) private User createdBy;
    private LocalDateTime createdAt=LocalDateTime.now(); private LocalDateTime updatedAt=LocalDateTime.now();
    @OneToMany(mappedBy="expense",cascade=CascadeType.ALL,orphanRemoval=true) private List<ExpenseSplit> splits=new ArrayList<>();
    @PreUpdate void preUpdate(){updatedAt=LocalDateTime.now();}
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public ExpenseGroup getGroup(){return group;} public void setGroup(ExpenseGroup v){group=v;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;}
    public String getDescription(){return description;} public void setDescription(String v){description=v;}
    public BigDecimal getTotalAmount(){return totalAmount;} public void setTotalAmount(BigDecimal v){totalAmount=v;}
    public User getPaidBy(){return paidBy;} public void setPaidBy(User v){paidBy=v;}
    public SplitType getSplitType(){return splitType;} public void setSplitType(SplitType v){splitType=v;}
    public ExpenseCategory getCategory(){return category;} public void setCategory(ExpenseCategory v){category=v;}
    public LocalDate getExpenseDate(){return expenseDate;} public void setExpenseDate(LocalDate v){expenseDate=v;}
    public User getCreatedBy(){return createdBy;} public void setCreatedBy(User v){createdBy=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public void setUpdatedAt(LocalDateTime v){updatedAt=v;}
    public List<ExpenseSplit> getSplits(){return splits;} public void setSplits(List<ExpenseSplit> v){splits=v;}
}
