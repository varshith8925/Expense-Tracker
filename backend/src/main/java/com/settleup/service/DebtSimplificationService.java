package com.settleup.service;
import com.settleup.entity.*;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.stereotype.Service;
import java.math.*;
import java.util.*;

@Service
public class DebtSimplificationService {
 private final GroupMemberRepository members; private final ExpenseRepository expenses; private final SettlementRepository settlements;
 public DebtSimplificationService(GroupMemberRepository members,ExpenseRepository expenses,SettlementRepository settlements){this.members=members;this.expenses=expenses;this.settlements=settlements;}
 @org.springframework.transaction.annotation.Transactional(readOnly=true)
 public Map<String,Object> simplify(UUID uid,UUID gid){
  if(!members.existsByGroupIdAndUserId(gid,uid))throw ApiException.forbidden("You are not a member of this group");
  List<Map.Entry<User,BigDecimal>> creditors=new ArrayList<>(),debtors=new ArrayList<>();
  for(GroupMember m:members.findByGroupId(gid)){BigDecimal net=BalanceService.groupNet(gid,m.getUser().getId(),expenses,settlements).setScale(2,RoundingMode.HALF_UP);if(net.compareTo(BigDecimal.ZERO)>0)creditors.add(new AbstractMap.SimpleEntry<>(m.getUser(),net));else if(net.compareTo(BigDecimal.ZERO)<0)debtors.add(new AbstractMap.SimpleEntry<>(m.getUser(),net.negate()));}
  creditors.sort((a,b)->b.getValue().compareTo(a.getValue()));debtors.sort((a,b)->b.getValue().compareTo(a.getValue()));
  int i=0,j=0;List<Map<String,Object>> payments=new ArrayList<>();
  while(i<debtors.size()&&j<creditors.size()){User debtor=debtors.get(i).getKey(),creditor=creditors.get(j).getKey();BigDecimal amount=debtors.get(i).getValue().min(creditors.get(j).getValue()).setScale(2,RoundingMode.HALF_UP);
   Map<String,Object>x=new LinkedHashMap<>();x.put("fromUserId",debtor.getId().toString());x.put("fromUserName",debtor.getFullName());x.put("toUserId",creditor.getId().toString());x.put("toUserName",creditor.getFullName());x.put("amount",Money.str(amount));payments.add(x);
   debtors.get(i).setValue(debtors.get(i).getValue().subtract(amount));creditors.get(j).setValue(creditors.get(j).getValue().subtract(amount));if(debtors.get(i).getValue().compareTo(BigDecimal.ZERO)==0)i++;if(creditors.get(j).getValue().compareTo(BigDecimal.ZERO)==0)j++;
  }
  BigDecimal total=payments.stream().map(p->Money.of((String)p.get("amount"))).reduce(BigDecimal.ZERO,BigDecimal::add);
  Map<String,Object>d=new LinkedHashMap<>();d.put("groupId",gid.toString());d.put("totalOutstanding",Money.str(total));d.put("suggestedTransactions",payments);d.put("numberOfPayments",payments.size());return d;
 }
}
