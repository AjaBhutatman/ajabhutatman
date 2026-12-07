# Booking setup (ek baar ka kaam, Google account se, free)

1. sheets.google.com par naya Blank sheet banao, naam rakho "Aja Bookings".
2. Menu: Extensions > Apps Script. Jo code pehle se likha hai use delete karo.
3. Is folder ki `Code.gs` file ka poora code copy karke wahan paste karo. Save (disk icon).
4. Upar function list mein `setup` chuno aur Run dabao. Google permission maangega: Review permissions > apna account > Advanced > Go to project > Allow.
5. Sheet par wapas jao. Ab "Bookings", "Availability" aur "How to use" tabs ban chuke honge.
6. Apps Script mein: Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy dabao aur "Web app URL" copy karo (https://script.google.com/macros/s/.../exec).
7. `assets/js/config.js` mein `API:''` ke quotes ke beech wo URL paste karo. Saath mein `UPI_ID` bharo aur apna payment QR image `assets/payment-qr.png` naam se upload karo.
8. Poori site (sab files) GitHub repo mein upload karo.

Roz ka kaam: Availability tab mein date, start, end, mode (Online/Offline/Both) likho. Booking aane par Bookings tab mein Status dropdown se Approved / Confirmed / Rejected chuno. Details "How to use" tab mein hain.
