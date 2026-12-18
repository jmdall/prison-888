package games.prison888.detours;
import java.time.*;

final class ReminderPlan {
 static final long QUIET = 3 * 3600000L;
 static boolean eligible(long day, long active, long installed, long done, long sent) {
  long gap = day - active;
  return day > installed && day > sent && day != done &&
     (gap >= 0 && gap <= 3 || gap == 7);
 }
 static long next(ZonedDateTime now,int minute,long active,long installed,long done,long sent,long lastVisit) {
  for(int n=0;n<=7;n++){
   LocalDate date=now.toLocalDate().plusDays(n);
   if(!eligible(date.toEpochDay(),active,installed,done,sent))continue;
   long at=date.atTime(minute/60,minute%60).atZone(now.getZone()).toInstant().toEpochMilli();
   if(at>now.toInstant().toEpochMilli() && at-lastVisit>=QUIET)return at;
  }
  return 0;
 }
}
