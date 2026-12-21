package com.settleup.entity;
import com.settleup.enums.GroupRole;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="group_members",uniqueConstraints=@UniqueConstraint(columnNames={"group_id","user_id"}))
public class GroupMember {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="group_id",nullable=false) private ExpenseGroup group;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @Enumerated(EnumType.STRING) @Column(nullable=false) private GroupRole role;
    private LocalDateTime joinedAt=LocalDateTime.now();
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public ExpenseGroup getGroup(){return group;} public void setGroup(ExpenseGroup v){group=v;}
    public User getUser(){return user;} public void setUser(User v){user=v;}
    public GroupRole getRole(){return role;} public void setRole(GroupRole v){role=v;}
    public LocalDateTime getJoinedAt(){return joinedAt;} public void setJoinedAt(LocalDateTime v){joinedAt=v;}
}
