package com.settleup.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="group_invitations")
public class GroupInvitation {
 public enum Status { PENDING, ACCEPTED, DECLINED }
 @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="group_id",nullable=false) private ExpenseGroup group;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="invited_by",nullable=false) private User invitedBy;
 @Enumerated(EnumType.STRING) @Column(nullable=false) private Status status=Status.PENDING;
 private LocalDateTime createdAt=LocalDateTime.now();
 public UUID getId(){return id;} public void setId(UUID v){id=v;}
 public ExpenseGroup getGroup(){return group;} public void setGroup(ExpenseGroup v){group=v;}
 public User getUser(){return user;} public void setUser(User v){user=v;}
 public User getInvitedBy(){return invitedBy;} public void setInvitedBy(User v){invitedBy=v;}
 public Status getStatus(){return status;} public void setStatus(Status v){status=v;}
 public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
}
