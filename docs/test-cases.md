# Test cases

1. Deploy from a private GitHub repository.
2. Confirm `/private/users.txt` is not publicly accessible (it is outside `site/`).
3. Open `/admin.html`; login with the row in `private/users.txt`.
4. Wrong credentials should return an authentication error.
5. Submit an order from `/booking.html`; it should appear in admin orders.
6. Approve or reject the order; reload and confirm the status persists.
7. Edit users.txt and redeploy; the updated credentials should be used.

## Acceptance & Rejection Notes (P14)
- Accept: valid equipment, 1–90 days, valid phone -> 201 Created, status "Kutilmoqda", admin can set "Tasdiqlandi".
- Reject: empty items, days <= 0 or > 90, invalid id -> 400 Bad Request; unauthorized admin -> 401.
