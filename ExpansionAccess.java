package games.prison888.detours;

import java.util.*;

// Future optional content only. The original modes and rewards never require a purchase.
// A billing adapter must supply verified, purchased (not pending) non-consumables.
// A failed or offline refresh must not replace the last verified snapshot.
final class ExpansionAccess {
 enum Pack { ESCAPE, CODES, STYLES }
 static Set<Pack> resolve(Collection<String> verifiedProducts) {
  EnumSet<Pack> grants=EnumSet.noneOf(Pack.class);
  for(String id:verifiedProducts){
   switch(id){
    case "expansion_escape": grants.add(Pack.ESCAPE); break;
    case "expansion_codes": grants.add(Pack.CODES); break;
    case "expansion_styles": grants.add(Pack.STYLES); break;
    case "expansion_complete": grants=EnumSet.allOf(Pack.class); break;
    default: break;
   }
  }
  return Collections.unmodifiableSet(grants);
 }
}
