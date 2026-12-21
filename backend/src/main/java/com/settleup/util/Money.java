package com.settleup.util;
import java.math.*;
public final class Money {
 public static BigDecimal of(String value){try{return new BigDecimal(value).setScale(2,RoundingMode.HALF_UP);}catch(Exception e){throw com.settleup.exception.ApiException.badRequest("Invalid monetary amount");}}
 public static String str(BigDecimal v){if(v==null)v=BigDecimal.ZERO;return v.setScale(2,RoundingMode.HALF_UP).toPlainString();}
}
