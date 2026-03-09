# Banner Version Testing & Cleanup Guide

## How to Test the Versions

Your home page now supports 3 banner layout versions accessible via URL query parameters:

### **V1: 3 Banners in One Row (25% - 50% - 25%)**
- **URL**: `?bannerVersion=v1`
- **Layout**: Left banner (25%) + Center slider (50%) + Right banner (25%)
- **Height**: 260px

### **V2: Slider + Right Banner (70% - 30%)**
- **URL**: `?bannerVersion=v2`
- **Layout**: Main slider (70%) + Right banner (30%)
- **Height**: 260px
- **Default**: This is the default if no parameter is provided

### **V3: Full Width Slider + Bottom Row**
- **URL**: `?bannerVersion=v3`
- **Layout**: Full-width slider (100%) + 2 small banners below (50% each)
- **Heights**: Slider 260px, Bottom banners 100px each

---

## How to Switch Between Versions

1. **Base URL**: `https://yoursite.com` → Shows V2 (default)
2. **V1**: `https://yoursite.com?bannerVersion=v1`
3. **V2**: `https://yoursite.com?bannerVersion=v2`
4. **V3**: `https://yoursite.com?bannerVersion=v3`

Each version displays a label at the top showing which version is active.

---

## How to Clean Up & Keep Your Winner

### **Step 1: Decide Which Version to Keep**
Test all three versions with your team and decide which one works best.

### **Step 2: If Keeping V1**
1. Delete `components/hero.tsx` (the switch logic file)
2. Rename `components/hero-v2.tsx` → `components/hero-v1.tsx`
3. Create new `components/hero.tsx` with only HeroV1 logic (copy from hero.tsx)
4. Update imports in `app/page.tsx` to use the final Hero component
5. Delete the version label code

### **Step 3: If Keeping V2** (Current Setup)
1. Delete `components/hero.tsx` (the switch logic file)
2. Keep `components/hero-v2.tsx` as is
3. Update `app/page.tsx` to import `HeroV2` instead of `Hero`
4. Everything stays the same, you're done!

### **Step 4: If Keeping V3**
1. Delete `components/hero.tsx` (the switch logic file)
2. Create new `components/hero-v3.tsx` with only HeroV3 logic (copy from hero.tsx)
3. Update imports in `app/page.tsx` to import and use HeroV3
4. Delete `components/hero-v2.tsx` (optional, if you want to keep the file for reference, you can)

---

## File Structure

Current files:
```
components/
  hero.tsx              ← NEW: Query param switch logic (temporary)
  hero-v2.tsx           ← ORIGINAL: Previous version (still exists)
```

After cleanup, keep only the winner's component file and remove `hero.tsx`.

---

## Important Notes

- ✅ No other components are affected - all other imports remain the same
- ✅ CategoryGrid, ProductSection, Footer, etc. all work normally
- ✅ The version label at top is only for reference during testing and can be removed during cleanup
- ✅ No database changes or configuration needed
- ✅ Easy to test on mobile, tablet, and desktop by just changing the URL

---

## Testing Checklist

- [ ] V1: Left/center/right layout looks good on desktop
- [ ] V2: Slider + right banner layout looks good
- [ ] V3: Full width slider + bottom row looks good
- [ ] Mobile responsiveness for chosen version
- [ ] Carousel navigation works smoothly
- [ ] Banner hover effects work
- [ ] CTA buttons are clickable
- [ ] Team has decided on final version
- [ ] Cleanup complete and working
