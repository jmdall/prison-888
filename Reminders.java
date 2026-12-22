package games.prison888.detours;

import android.app.*;
import android.content.*;
import java.time.*;

public final class Reminders extends BroadcastReceiver {
 static final String DAILY="daily", CHANNEL="daily_code", ALARM="games.prison888.REMINDER";
 static final int ID=888;
 static boolean visible;
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("daily",Context.MODE_PRIVATE);}
 static long today(){return LocalDate.now().toEpochDay();}
 static boolean allowed(Context c){
  NotificationManager m=c.getSystemService(NotificationManager.class);
  NotificationChannel channel=m.getNotificationChannel(CHANNEL);
  return m.areNotificationsEnabled() && (channel==null || channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
 }
 static void visit(Context c, boolean foreground){
  visible=foreground;
  SharedPreferences p=prefs(c);
  p.edit().putLong("install",p.getLong("install",today())).putLong("active",today())
   .putLong("visit",System.currentTimeMillis()).apply();
  c.getSystemService(NotificationManager.class).cancel(ID);
  schedule(c);
 }
 static void schedule(Context c){
  AlarmManager alarms=c.getSystemService(AlarmManager.class);
  PendingIntent intent=PendingIntent.getBroadcast(c,ID,new Intent(c,Reminders.class).setAction(ALARM),
    PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  alarms.cancel(intent);
  SharedPreferences p=prefs(c);
  if(!p.getBoolean("enabled",false)||!allowed(c)||visible)return;
  long at=ReminderPlan.next(ZonedDateTime.now(),p.getInt("minute",1110),p.getLong("active",-1),
   p.getLong("install",today()),p.getLong("done",-1),p.getLong("sent",-1),p.getLong("visit",0));
  if(at>0)alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,intent);
 }
 @Override public void onReceive(Context c,Intent intent){
  SharedPreferences p=prefs(c);
  long day=today();
  int late=LocalTime.now().toSecondOfDay()/60-p.getInt("minute",1110);
  if(ALARM.equals(intent.getAction()) && late>=0 && late<90 && !visible &&
      p.getBoolean("enabled",false) && allowed(c) &&
      System.currentTimeMillis()-p.getLong("visit",0)>=ReminderPlan.QUIET &&
      ReminderPlan.eligible(day,p.getLong("active",-1),p.getLong("install",day),p.getLong("done",-1),p.getLong("sent",-1))){
   NotificationManager m=c.getSystemService(NotificationManager.class);
   String title=p.getString("title","Daily code");
   NotificationChannel channel=new NotificationChannel(CHANNEL,title,NotificationManager.IMPORTANCE_LOW);
   channel.setShowBadge(false);
   m.createNotificationChannel(channel);
   Intent open=new Intent(c,Game.class).setAction(DAILY).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
   PendingIntent tap=PendingIntent.getActivity(c,ID,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
   String body=p.getString(day%2==0?"a":"b",title);
   Notification note=new Notification.Builder(c,CHANNEL).setSmallIcon(c.getResources().getIdentifier("ic_daily","drawable",c.getPackageName()))
      .setContentTitle(title).setContentText(body).setAutoCancel(true).setContentIntent(tap)
      .setTimeoutAfter(LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()-System.currentTimeMillis()).build();
   try {m.notify(ID,note);p.edit().putLong("sent",day).apply();}catch(SecurityException ignored){}
  }
  schedule(c);
 }
}
