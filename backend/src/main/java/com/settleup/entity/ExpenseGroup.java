package com.settleup.entity;
import com.settleup.enums.GroupCategory;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="expense_groups")
public class ExpenseGroup {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @Column(nullable=false) private String name;
    @Column(length=2000) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private GroupCategory category;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="created_by",nullable=false) private User createdBy;
    private LocalDateTime createdAt=LocalDateTime.now(); private LocalDateTime updatedAt=LocalDateTime.now();
    @PreUpdate void preUpdate(){updatedAt=LocalDateTime.now();}
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public String getName(){return name;} public void setName(String v){name=v;}
    public String getDescription(){return description;} public void setDescription(String v){description=v;}
    public GroupCategory getCategory(){return category;} public void setCategory(GroupCategory v){category=v;}
    public User getCreatedBy(){return createdBy;} public void setCreatedBy(User v){createdBy=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
    public LocalDateTime getUpdatedAt(){return updatedAt;} public void setUpdatedAt(LocalDateTime v){updatedAt=v;}
}
