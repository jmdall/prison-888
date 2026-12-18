package games.prison888.detours;

import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import com.android.billingclient.api.*;
import java.util.*;

// Only the Android client can commit an entitlement. The game receives status and localized price.
public final class Premium implements PurchasesUpdatedListener {
 private static final String PRODUCT="premium_full";
 private static final int OK=BillingClient.BillingResponseCode.OK;
 private final Game game;
 private final BillingClient client;
 private final SharedPreferences cache;
 private ProductDetails item;
 private volatile String state="loading", price="";
 private boolean connecting, closed, checkout;
 private int generation;

 Premium(Game activity){
  game=activity;
  cache=game.getSharedPreferences("play_access",0);
  client=BillingClient.newBuilder(game).setListener(this)
    .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
    .enableAutoServiceReconnection().build();
 }
 @JavascriptInterface public boolean owned(){return cache.getBoolean(PRODUCT,false);}
 @JavascriptInterface public String status(){return state;}
 @JavascriptInterface public String amount(){return price;}
 @JavascriptInterface public void restore(){game.runOnUiThread(()->refresh(true));}
 @JavascriptInterface public void buy(){game.runOnUiThread(this::launch);}
 void close(){closed=true;client.endConnection();}
 private void notifyGame(String value){
  if(closed)return;
  state=value;
  game.updatePremium();
 }
 void refresh(boolean manual){
  if(closed||connecting||checkout)return;
  if(manual)notifyGame("loading");
  if(client.isReady()){query(manual);return;}
  connecting=true;
  client.startConnection(new BillingClientStateListener(){
   public void onBillingServiceDisconnected(){game.runOnUiThread(()->{connecting=false;notifyGame("offline");});}
   public void onBillingSetupFinished(BillingResult result){
    game.runOnUiThread(()->{
     connecting=false;
     if(result.getResponseCode()==OK)query(manual);else notifyGame("offline");
    });
   }
  });
 }
 private void query(boolean manual){
  if(closed)return;
  final int id=++generation;
  client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
    (r,list)->game.runOnUiThread(()->{
      if(closed||generation!=id)return;
      if(r.getResponseCode()!=OK){notifyGame("offline");return;}
      if(handle(list))return;
      cache.edit().putBoolean(PRODUCT,false).apply();
      notifyGame("loading");
      QueryProductDetailsParams.Product prod=QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUCT)
        .setProductType(BillingClient.ProductType.INAPP).build();
      client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(prod)).build(),
        (res,items)->game.runOnUiThread(()->{
          if(closed||generation!=id)return;
          item=null;price="";
          if(res.getResponseCode()==OK)for(ProductDetails d:items.getProductDetailsList()){
           if(PRODUCT.equals(d.getProductId())&&d.getOneTimePurchaseOfferDetails()!=null){
            item=d;price=d.getOneTimePurchaseOfferDetails().getFormattedPrice();break;
           }
          }
          notifyGame(item==null?"offline":manual?"empty":"ready");
        }));
    }));
 }
 private boolean handle(List<Purchase> list){
  boolean pending=false;
  for(Purchase p:list){
   if(!game.getPackageName().equals(p.getPackageName())||!p.getProducts().contains(PRODUCT))continue;
   if(p.getPurchaseState()==Purchase.PurchaseState.PENDING){pending=true;continue;}
   if(p.getPurchaseState()!=Purchase.PurchaseState.PURCHASED||p.getPurchaseToken().isEmpty())continue;
   cache.edit().putBoolean(PRODUCT,true).apply();
   notifyGame("owned");
   if(!p.isAcknowledged()){
    int id=generation;
    client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
     r->game.runOnUiThread(()->{if(id==generation&&r.getResponseCode()!=OK)notifyGame("ack");}));
   }
   return true;
  }
  if(pending){cache.edit().putBoolean(PRODUCT,false).apply();notifyGame("pending");}
  return pending;
 }
 private void launch(){
  if(closed||checkout||owned()||item==null||!("ready".equals(state)||"empty".equals(state)||"cancel".equals(state)))return;
  if(!client.isReady()){refresh(true);return;}
  checkout=true;
  generation++;
  BillingFlowParams.ProductDetailsParams.Builder details=BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(item);
  String token=item.getOneTimePurchaseOfferDetails().getOfferToken();
  if(token!=null&&!token.isEmpty())details.setOfferToken(token);
  notifyGame("loading");
  BillingResult r=client.launchBillingFlow(game,BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(details.build())).build());
  if(r.getResponseCode()!=OK){checkout=false;refresh(true);}
 }
 @Override public void onPurchasesUpdated(BillingResult result,List<Purchase> list){
  game.runOnUiThread(()->{
   if(closed)return;
   generation++;checkout=false;
   if(result.getResponseCode()==OK&&list!=null&&handle(list))return;
   if(result.getResponseCode()==BillingClient.BillingResponseCode.USER_CANCELED)notifyGame("cancel");
   else refresh(true);
  });
 }
}
