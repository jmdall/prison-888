package games.prison888.detours;
import java.time.*;
import java.util.*;
public class Check42 {
 public static void main(String[] args) {
  ZonedDateTime today=ZonedDateTime.of(2026,3,28,12,0,0,0,ZoneId.of("Europe/Paris"));
  long d=today.toLocalDate().toEpochDay();
  long active=today.toInstant().toEpochMilli();
  for(int n=0;n<12;n++){
   assert ReminderPlan.eligible(d+n,d,d,-1,-1)==(n==1||n==2||n==3||n==7);
   assert !ReminderPlan.eligible(d+n,d,d,d+n,-1);
   assert !ReminderPlan.eligible(d+n,d,d,-1,d+n);
  }
  assert ReminderPlan.next(today,1110,d,d,-1,-1,active)==today.plusDays(1).withHour(18).withMinute(30).toInstant().toEpochMilli();
  assert ReminderPlan.next(today,1110,d,d-1,-1,-1,active)==today.withHour(18).withMinute(30).toInstant().toEpochMilli();
  assert ReminderPlan.next(today,840,d,d-1,-1,-1,active)==today.plusDays(1).withHour(14).toInstant().toEpochMilli();
  assert ReminderPlan.next(today.plusDays(8),1110,d,d,-1,-1,active)==0;
  assert ExpansionAccess.resolve(Arrays.asList("unknown")).isEmpty();
  assert ExpansionAccess.resolve(Arrays.asList("expansion_escape","expansion_codes")).size()==2;
  assert ExpansionAccess.resolve(Arrays.asList("expansion_complete","expansion_styles")).size()==3;
  System.out.println("Schedule, DST, quiet period, cutoff and optional pack mapping OK");
 }
}
