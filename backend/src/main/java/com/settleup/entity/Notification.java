package com.settleup.entity;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name="notifications")
public class Notification {
    @Id @GeneratedValue @Column(columnDefinition="uuid") private UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @Column(nullable=false) private String title;
    @Column(length=2000) private String message;
    @Column(nullable=false) private boolean readFlag=false;
    private LocalDateTime createdAt=LocalDateTime.now();
    private String actionType;
    private String actionId;
    public UUID getId(){return id;} public void setId(UUID v){id=v;}
    public User getUser(){return user;} public void setUser(User v){user=v;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;}
    public String getMessage(){return message;} public void setMessage(String v){message=v;}
    public boolean isRead(){return readFlag;} public void setRead(boolean v){readFlag=v;}
    public LocalDateTime getCreatedAt(){return createdAt;} public void setCreatedAt(LocalDateTime v){createdAt=v;}
    public String getActionType(){return actionType;} public void setActionType(String v){actionType=v;}
    public String getActionId(){return actionId;} public void setActionId(String v){actionId=v;}
}
