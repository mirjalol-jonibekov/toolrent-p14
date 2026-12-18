# TOOLRENT — Netlify Admin (users.txt edition)

## Nima o‘zgardi?
- Admin login/paroli `private/users.txt` faylidan olinadi.
- Netlify Environment Variables talab qilinmaydi.
- `users.txt` public `site/` papkasidan tashqarida turadi va Netlify Function bundle ichiga qo‘shiladi.
- Admin sessiyalari Netlify Blobs ichida saqlanadi.
- Barcha buyurtmalar bitta `products_info.json` nomli JSON blob ichida Netlify Blobs'da doimiy saqlanadi.
- Admin panel Netlify uslubidagi toza, light dashboard dizaynida.

## Muhim: GitHub repository PRIVATE bo‘lsin
`private/users.txt` deploy uchun repository ichida bo‘lishi kerak. Repository'ni **Private** qiling. Uni public GitHub repository'ga joylamang: `users.txt` repoda plain text bo‘ladi.

## Loginni o‘zgartirish
`private/users.txt` faylini oching. Format:
```
# One account per line: username:password
admin:admin
```
Login/parolni o‘zgartirish uchun `admin:admin` qatorini, masalan, `myadmin:MyStrongPassword123!` ko‘rinishida o‘zgartiring. Har bir foydalanuvchi uchun yangi qatordan yana `username:password` yozish mumkin. O‘zgarishlardan so‘ng GitHub'ga push qiling va Netlify deploy tugashini kuting.

## Netlify deploy (drag-and-drop emas)
1. ZIPni oching.
2. GitHub'da **Private** repository yarating.
3. ZIP ichidagi TOOLRENT_Netlify_UsersTxt papkasining ichidagi barcha fayl va papkalarni repository root'iga yuklang. `netlify.toml` root'da turishi shart.
4. Netlify → Add new site → Import an existing project → GitHub → shu repository.
5. `netlify.toml` avtomatik `npm install`, publish=`site`, functions=`netlify/functions` sozlaydi.
6. Deploy tugagach saytingizni oching.
7. Admin: `https://YOUR-SITE.netlify.app/admin.html`

## Sayt sahifalari
- `/` — bosh sahifa
- `/catalog.html` — katalog
- `/booking.html` — ijara buyurtmasi
- `/about.html` — loyiha haqida
- `/admin.html` — admin panel

## Texnologiyalar
HTML, CSS, Vanilla JS, Netlify Functions, Netlify Blobs, Node.js built-in fs/crypto.

## Eslatma
- `users.txt` parollarni oddiy matn ko‘rinishida saqlaydi. Shu sababli private GitHub repository ishlating va kuchli parol tanlang.
- Bu o‘quv/demo yechim. Real biznesda parolni hash qilish, rate limiting va professional identity provider ishlatish ma’qul.
- Buyurtma va sessiyalar Netlify Blobs orqali saqlanadi; deploylar orasida saqlanib qoladi.
- Node.js serverni kompyuteringizda 24/7 ishlatishingiz shart emas.


## Buyurtmalarni saqlash
Netlify Blobs → `toolrent-orders` store → `products_info.json` key.
Har bir buyurtma shu JSON ichidagi `orders` massiviga qo‘shiladi. Admin ro‘yxati ham, statusni tasdiqlash/rad etish ham aynan shu JSON yozuvini o‘qiydi va yangilaydi. Eski versiyadagi `orders/*.json` yozuvlari birinchi o‘qishda avtomatik import qilinadi.

## Git Workflow & Verification
- Branch: feature/booking-validation-rule merged into main via Pull Request.
- Security note: update private/users.txt credentials before production use.
