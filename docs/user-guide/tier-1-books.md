# Tier 1: Books (every plan)

Every company has these. They are double-entry books: every transaction takes money out of one account and puts it
into another, so the books always balance. You don't need to know debits and credits for everyday work.

## 1. First steps for a new company

1. **Bring in what you have.** Coming from QuickBooks or a spreadsheet: see section 9. Starting fresh: record your
   bank balance as of the start date (section 3).
2. **Check your accounts** (Accounts tab). Add your bank accounts and credit cards if they aren't listed.
3. **Set up invoicing** (section 4): letterhead, logo, rates.
4. **Invite people** (section 8).

## 2. Home

The tiles show cash in the bank, and income, expenses and profit for this fiscal year. "✓ Your books are in balance"
is checked every time the page loads. A full check of the books also runs every night.

### Home cards and Statistics

Beside *Record a transaction* are shortcut cards for the jobs you do most (New invoice, Customer paid, Enter a bill,
Banking, Credit cards, New trip, Profit & Loss…). Press one to go straight there. **Arrange cards** lets you make the page yours:

- **Add a card** from the list of the ones not showing (Pay a bill, Pay the credit card, Import from MileIQ, Timesheet, Payroll, Balance
  Sheet, Journal entry, Back up your books…).
- **Move** a card by dragging it, or with its arrows: ‹ › (or ↑ ↓ under *Record a transaction*) change its place, and
  **→ column / ← column** moves it between the two columns.
- **✕** removes a card (add it back any time). **Back to the standard cards** starts over.

Your arrangement is yours alone and follows you from computer to phone. Cards for things your role can't do don't show.

The **Statistics** card (under *Record a transaction* to start with) shows this month's money in and out. Press it for
the last 12 months of income and expenses, cash in the bank at each month's end, this year's largest expenses, and what
customers owe you and you owe vendors, with any past-due part. Hover over (or tap) a month to see its numbers, or open
**Show the numbers** for the table.

**Credit cards** opens Banking with your card chosen: import the card's statement, match or categorize each charge, and
reconcile it, just like a bank account. **Pay the credit card** fills in *Record a transaction* as a *Transfer* from your
bank to the card; type the amount and Save. (With more than one card, pick the right one in the list.)

### Zoom (bottom of the screen)

The bar along the bottom has a zoom slider, like Word's: drag it, or press **−** / **+** to make everything bigger or
smaller in steps of 10% (50% to 200%). Press the percentage to go back to 100%. The setting is kept on this computer (or
phone) for next time; printing always uses normal size.

Beside the zoom are two more buttons. **⤢ Full screen** makes zAccountant fill the whole screen, like a slideshow (press
it again, or Esc, to go back; iPhones don't offer it). **⋮ Options** holds this device's display settings. Today it shows
*Theme override* (follow the device's light/dark setting, or pick one), marked *coming*: the choice is kept but doesn't
change anything yet.

## 3. Recording transactions

- **Quick way (Home → Record a transaction):** choose *Money in*, *Money out* or *Transfer*. Enter the date, a
  description, the amount, the bank account, and what it was for. That's a complete, balanced entry. For *Money out*,
  *Paid from* also lists your credit cards: a charge on the card raises what you owe on it instead of lowering the bank.
- **Advanced journal entry (Transactions tab):** for anything else, such as depreciation, or a loan payment split
  into principal and interest. Each line is a debit or a credit, and the entry saves only when the "Difference" is
  $0.00. Rule of thumb: money arriving in an account you own is a debit; income is a credit.
- **Mistakes are never erased.** Press **edit** on an entry you typed (a journal entry, a quick transaction, a recurring
  one or an imported one): the form opens filled in, you fix it and press **Save correction**. zAccountant reverses the
  old entry and posts the corrected one in a single step, so your accountant sees both. **reverse** alone cancels an
  entry without a replacement. Entries that belong to something else say where to
  change them instead (*void on Sales*, *Bills*, *Trips*, *Payroll*, or *Banking (Undo)*), so that record stays right.
  An entry the bank already agrees with (posted or matched in Banking, or ticked in a reconciliation) can't be reversed
  here: undo it in Banking first; a reconciled one stays as it is.
- **Recurring entries** (rent, a loan payment): tick "repeat" on a journal entry. Entries that are due post each
  night, or press **Post due entries now**. **edit** changes the name, memo, accounts, amounts or end date from the next
  date on (rent went up in July: change it in June); entries already posted stay as they were. **stop** ends it;
  **restart** picks it up again at its next date. To change the start date or how often, stop it and start a new one.
- **Search** by words, dates, account, an amount range, or where the entry came from (bank, invoice, payroll…).

## 4. Sales: invoices and getting paid

### Set up once (Settings, owner or anyone with company-settings permission)

- **Invoice letterhead and logo:**
  - Drag your logo (PNG or JPEG) onto the dashed box, or click it to choose the file. The box beside it shows the
    logo your invoices will print.
  - Type the address that prints under your company name.
  - Add a note for every invoice, such as your **tax ID** and **state engineering firm number**.
  - Add a closing line ("Thank you for using us for your Engineering Consulting Services").
- **Invoice rates and items:**
  - These are your hourly rates (Eng Std Rate, Eng Overtime Rate, Drafting…), the costs you pass on
    (equipment rental, lodging, rental car, airfare), and **by the day** rates such as **Per diem (meals)**: on the
    invoice line, type the number of days in Hours / qty and the daily rate is the price (3 × $68.00). By-the-day
    rates are not taxed unless you tick **Charge sales tax on it**; treat a per diem like your other travel costs.
    (No saved rate yet? On an invoice line pick **+ Add new rate…**, choose **By the day: per diem** and save.)
  - **Start with an engineering firm's list** adds the usual names. Then press **edit** on each one and type your
    price, whether it is taxable, and the income account it goes to.
  - Leave the price empty for costs that change every time.
  - **hide** removes a rate from the invoice list without losing its history.
  - **Changing a price** affects new invoice lines from then on. Invoices already saved keep the price they were
    written with (like a signed drawing: a revised standard detail doesn't change sheets already issued). If an
    open invoice, or one you are editing, has a line at the old price, a note under that line says
    *The saved rate for … is now $X* with a **Use $X** button; press it only if you want that line re-priced.

### Customers

**+ New customer**: name, email, address (it prints in the Bill To box), and payment terms in days (20 days means
the invoice is due 20 days after its date).
Already writing the invoice? Choose **+ Add new customer…** at the top of the Customer list: the same form pops up
over the invoice, and the new customer is picked when you save it (bills have **+ Add new vendor…**).

To change a customer's details, open the **Customers** tab and press **edit** on their row. The same form opens
filled in; change what you need and press **Save changes**. Invoices already written keep their numbers and amounts,
but they show the new name and address when you open or print them. Vendors work the same way under Bills → Vendors.

**A customer with divisions** (for example DWH in San Antonio and Austin): add one customer per division, such as
"DWH - SATX" and "DWH - AUS", each with its own address. Type the same name in **Part of** (DWH) on each. The aging
report then shows each division and also a DWH total.

**People** on a customer: the claims adjusters (or other contacts) you send invoices to, each with a name, email and
phone. Press **+ Add person** to add one.

### Writing an invoice

1. **+ New invoice**: choose the customer. Type an invoice number (your job number, such as 26-134), or leave it
   empty to get the next number automatically. Set the date.
   If that number is already used, the invoice gets the next letter: typing 2601 a second time saves **2601A**,
   then 2601B, and after 2601Z comes 2601AA. A message tells you the number it was saved under.
2. **Attention**: pick the adjuster from the customer's people, and **Send to** fills in with their email. A name
   you type that isn't saved yet gets a tick box, "Save … to DWH - SATX for next time". **Claim / job number** is
   the client's own number; it prints in the box with the invoice number. **Their client, c/o** is for invoices to
   an attorney: type the attorney's client (Ms Smith) and Bill To opens with "Ms Smith c/o Jane Doe, ATTY".
   **Project** (optional): the project name and site address. They print beside Bill To.
   **Project** (the list above the project block): pick it and the customer, the project block (name and site
   address) and the invoice number (the project number) fill in when they're empty.
   The list is by project number, newest first (26-153 above 26-152, 25-107A after 25-108), and every entry reads
   *number · project · customer*. The project lists on bill lines, trips and the Road page are in the same order.
   The **⏱ Pull in unbilled time and costs** button turns **red**, with a count, when something is waiting to be billed
   for the chosen project (or customer), and stays **grey** when there is nothing to pull. It lists the project's billable hours from timesheets and the costs on bills
   marked "bill to client" that aren't on an invoice yet. Pick the rate for the hours (Eng Std Rate…) and the item for
   the costs, untick anything to leave for later, and press **Add … lines**. Each hour or cost can be billed only
   once: it drops off the list when the invoice is saved, and comes back if that invoice is voided. Leave the project
   empty to see everything for all of the customer's projects. Hours are billed to 2 decimals (50 minutes = 0.83 h), so the hours your client sees × the rate is the amount.
   The invoice shows hours to at most 2 decimals. If you type more (0.8333), the invoice shows them in full whenever
   0.83 × the rate would give a different amount, so the arithmetic on the page always checks.
3. For each line:
   - **Rate or item:** pick one, and the rate, tax and income account fill in. **+ Add new rate…** at the bottom of
     the list opens a small form, saves the new rate and puts it on the line. If a rate has no price saved yet, a note
     under the line says so: type the price in **Rate / price** and press **Keep … as the rate** to save it for next time.
   - **Income account:** new lines start on the income account you used last (4100 Service Revenue the first time).
     4000 Sales is for goods; an engineering firm's fees go to 4100.
   - **Date:** the day the work was done or the cost was incurred. The lines keep themselves in date order, oldest
     first: after you change a date, add a line or pull in time and costs, they re-sort (lines with no date go last).
   - **Task / description:** Report, Site visit, Deposition…
   - **Hours / qty:** hours for a rate (half an hour can be typed .5 or 0.5, or as minutes: 20/60 becomes 0.33 and
     1+45/60 becomes 1.75); usually 1 for a cost. A share like 1/2 or 1/3 stays as you typed it.
   - **Rate / price:** change it for a one-off rate (for example 1.25 × your standard rate).
   - **Tax:** tick it if the line is taxable.
   - **Amount:** hours × rate, rounded to the cent. If the invoice you sent rounded a line a cent or two differently,
     right-click the amount (or double-click it) and type the amount you sent. It can differ from hours × rate by at
     most $1.00; for a bigger change, fix the hours or rate. A typed amount is marked "typed"; **undo** goes back
     to hours × rate.
   - **Comment lines:** for a note the client should read, such as "Weather: return trip needed" or "Tenant
     no-show, unit 204 skipped", choose **Comment (text only, no amount)** in the Rate or item list. The line becomes
     one wide box for your text, with a date so it sits next to that day's work. It prints on the invoice and the
     PDF in italics, with no hours, rate or amount, and it never changes the total, the sales tax, payments or any
     report. **undo** turns it back into a priced line. (An invoice still needs at least one priced line.)
   - **Jobs sharing these expenses** (top of the lines): when one trip served several jobs, set the number of
     jobs (1 by default, never less). Each cost passed on (lodging, rental car, airfare) gets quantity 1/3 for
     3 jobs, so $350 of lodging bills $116.67. Hourly rates aren't split. Write one invoice per job with the same
     number. To split one cost differently, type its quantity yourself (0.5, 1/4…); it stays as you typed it.
4. **Sales tax rate %:** type it (for example 8.25). Press **📌 Save 8.25% as the default** and every new invoice
   starts with it. Only lines with Tax ticked are taxed. The tax is worked on their total, rounded to the cent once.
5. Check the subtotal, tax and total, then **Save invoice**. Saving records the income and what the customer owes
   (Accounts Receivable).

**Print / Save PDF** prints the invoice with your logo, letterhead, Bill To, Project, invoice number, date, due
date, terms, the lines (Hours, Date, Description, Rate, Tax, Amount), sales tax, total, payments and balance due.
On paper the heading row of the lines is blue with white letters and every other line is shaded light blue.
Bill To and Project sit side by side in matching boxes (your tax ID note goes in the Project box). The closing line
from Settings → Invoice letterhead prints beside the balance due ("Thank you for your business." until you type
your own). Chrome and Edge print a page number at the bottom instead of the date and web address; in Safari, untick
"Print headers and footers" in the print window.
In the print window, choose "Save as PDF" to email it.

**✉ Email** opens your computer's email program (Outlook, Mail…) with the Send to address, a subject (invoice
number, claim number and project) and a short note filled in. Attach the PDF yourself; zAccountant doesn't send email
itself yet. On Windows, the button opens whichever program is set under Settings → Apps → Default apps → "mailto".

### Payment plans (no interest)

For a customer who pays an invoice in monthly parts, such as discounted community work, fill in **Payment plan** at
the bottom of the invoice: the **number of payments** and the date the **first payment is due**. zAccountant splits the
total evenly (a cent more on the first ones when it doesn't divide) and shows the schedule: 8 payments of $250.00,
monthly, the last on 6/1/2027.

- A customer paying on schedule is **never past due**: not on the invoice list, the customer list or the Aging report.
  Only a payment past its own date counts as late, and the Aging report ages it from that date.
- Payments are applied to the earliest plan payments first. The invoice view (and the printed invoice) lists the
  schedule with what is paid and what is still due. The invoice list shows the next payment's date ("plan 3 of 8").
- **Change details** on the invoice adds, changes or removes a plan at any time, even after payments came in. It
  moves no money; empty the number of payments to remove it.
- **Sales → Payment plans** (or the **🗓️ Payment plans** card on Home) lists every open plan with its next payment
  and anything behind. **Receive payment** opens the payment form with that customer and the next payment filled in.
  **Statement** shows a page to print or save as PDF for the customer: the payments received and applied, what has been
  paid so far, the balance remaining and the schedule.

### Late charges (interest and a late-statement fee)

Off until the owner turns them on in **Settings → Late charges**: the **yearly rate** (APR, for example 6%), the
**late-statement fee** (for example $35.00), the **grace period** (30 days past the due date) and the longer grace for
**homeowners** on invoices due in November or December (60 days). Your contract with the customer must allow the rate.

Once a month, open **Sales → Late charges**, pick the date and look at the list before posting anything. For each
customer it shows the invoices past their grace period, what is past due, one month of interest and the fee. Example:
$1,200.00 past due at 6% a year is $1,200.00 × 6% ÷ 12 = $6.00 interest, plus the $35.00 fee, for $41.00.
**Post** makes one ordinary invoice for each customer, dated that day, which you print or email like any other.

- Never charged: invoices on a **payment plan**, customers marked **Never charge this customer late charges** (on the
  customer's form), and invoices marked **No late charges** (on the invoice, or later with **Change details**).
- Mark a customer **Homeowner** on their form to give them the longer November/December grace.
- No interest on interest: a late-charge invoice is never charged itself. A customer is charged once a month at most;
  voiding that month's late-charge invoice lets you run it again.
- The charges go to the income account **Late Charges & Finance Charges** (4910), added the first time you post.

### Old invoices from before zAccountant

Invoices you sent before you started here that are still unpaid can be brought in, so their payments can be applied
and the checking account reconciles. On **Sales**, drop the invoice's PDF on **Bring in an old invoice** (or click
it to choose the file). It must be a PDF with text in it, like the ones Excel saves, not a scanned picture.

- A new invoice opens, filled in from the PDF: number, date, due date (date + terms), Bill To (with the client c/o
  the attorney), the project block, each line, the tax and the total. A box above it shows the PDF's TOTAL DUE.
- If the customer isn't saved yet, the customer form pops up with the name and address filled in. Save it.
- Hours on the PDF are rounded (2.73 h may really be 2 h 44 min). When hours × rate doesn't give the printed subtotal,
  the line is entered as 1 × the subtotal, with the hours in its description, so the total matches what you sent.
- Red notes point out what to check: an invoice number already in the books, a line dated in another year, or lines
  that don't add up to the TOTAL DUE.
- The lines go to the income account you use (4100 Service Revenue). If you already entered this invoice in your
  opening balances, don't bring it in again: that would count it twice.
- Check the form and press **Save**. Then record the payment against it as usual. The PDF itself isn't kept.

### Getting paid

**Receive payment**: choose the customer, the date, the bank account it went into and the method. Then enter how
much goes to each open invoice (**Pay all in full** fills them in). One payment can cover several invoices.

### Photos of the check

When a customer pays by check, you can keep a photo of the check and of the printed remittance (the slip that names
the invoice) with the payment. On an iPhone, open zAccountant in Safari: in **Receive payment**, press **📷 Take
photo** and the camera opens. **Choose photo** picks one you already took. Add up to 6 photos, then **Save payment**.

- To see them later, or add one you forgot, open the **Payments** tab and press **photos** (or **add photo**) on the
  payment's row. Press a photo to open it full size.
- A **PDF** can be kept the same way: **📄 Attach PDF** adds the bank's deposit confirmation or a remittance that
  came by email (3 MB at most). It shows as a PDF tile; press it to open.
- A photo is a record only. It doesn't deposit the check; take the check to the bank as usual.
- A check photo shows the customer's bank account numbers. Only people in your company can see it.
- If you edit the payment, its photos stay with the corrected payment.

### Mistakes and reports

- The invoice list (Open, Paid, Voided or All) starts newest first. Click **Number**, **Customer**, **Date**, **Due**,
  **Total** or **Balance** at the top to sort by it, and click again to reverse (▲ smallest first, ▼ largest first; the
  faint ⇅ marks a heading you can sort by). Your choice is remembered on that computer. The bill list works the same way.
- To fix a mistake on an invoice, open it and press **Edit**. The form opens filled in; change what's wrong and press
  **Save changes**. Behind the scenes the old invoice is voided and the corrected one takes its place with the same
  number. The old one stays in the Voided list, marked "Replaced". Bills work the same way.
- To fix a payment (wrong amount, date or check number), open the **Payments** tab and press **edit** on its row.
- An invoice that already has payments can still be edited with **Edit** (a wrong hour count found after the customer
  paid part). The payments move to the corrected invoice exactly as they are: the bank deposits, check photos and
  reconciliation are not touched, and the balance due is the new total less what was paid. Three rules: the new
  total can't be less than what has been paid, the customer stays the same, and the invoice date must be on or before
  the first payment. If the corrected total is smaller than what was paid, fix or void a payment first.
  To change only its **memo**, **due date** or **claim / job number** (the customer asked for their PO on it), press
  **Change details**: the amounts stay as they are, nothing in the books moves, and the change is in the audit trail.
- An invoice with no payments can also be **voided** outright. It stays on record, marked void.
- Edit and Void need the owner's or accountant's permission, because both reverse a saved entry.
- The **Aging report** shows who owes you and how late, in 30-day groups, and checks that it agrees with Accounts
  Receivable.

## 5. Bills: paying vendors

Bills work like invoices in reverse. Add a vendor (tick **1099** for contractors you will report at year end).
Enter each **bill** with its expense accounts when it arrives. Press **Pay bills** when you pay. Until then the bill
sits in Accounts Payable, so your profit is right even before you pay. The **Aging report** shows what you owe and
what's overdue.

**Put a bill under a different category** (or fix a line or amount): press **edit** at the end of the bill's row in
the list (or open the bill and press **Edit**). The form opens filled in; pick the right expense account on the line
and press **Save changes**. The old bill is voided and the corrected copy takes its place with the same number, so
both stay on record. A paid bill can be edited too: its payments move to the corrected copy untouched. The same
**edit** link is on each invoice row. Editing needs the "post" permission, the same as Void.

**Costs you pass on to a client** (airfare, rental car, lodging): on the bill line, pick the **Project** and leave
**Bill to client** ticked. The cost then waits on that project's "Pull in unbilled time and costs" list. A cost paid
by credit card is entered the same way: a bill from the airline, paid from the credit card account. A bill whose cost
is already on an invoice can't be edited or voided until that invoice is.

### Trips

**Trips** (top menu) keeps what a trip cost and which projects it was for.

1. **+ New trip**: a name (Dallas, Oct 4-6) and the dates. Under **Projects and their share of the trip**, pick each
   project and type its share in percent: a major client might carry 80% and a smaller job 10%. **Split evenly** fills
   in equal shares. The shares can add up to less than 100%; the rest isn't billed to anyone. Once a project has billed
   part of the trip, its share is fixed (so the trip never bills more or less than its shares); the others can change.
2. **+ Add cost** for each expense: pick what it was (Airfare, Rental car, Lodging, Meals, Per diem, Tolls, Mileage, Other), the
   date, who was paid, the amount, the expense account, and what you paid with (bank, credit card, or an owner account
   when you paid personally). For **Mileage**, type the miles and the rate per mile (the IRS standard mileage rate for
   the year, from irs.gov, or your own); the amount is worked out. For **Per diem** (meals, no receipt), type the
   **Days** and the **Rate per day** (your own, or the city's GSA meals rate from gsa.gov; GSA pays 75% on the first and
   last travel day, so three days is 2.75); the amount is worked out and, if you leave "What it was" empty, it reads
   *Meals per diem, 2.75 days × $68.00*. Each project's invoice pulls in its share like any other trip cost.
   Forgot to send a cost from the road? Add it here at the desk the same way. **📷 Take photo** keeps the receipt with the cost;
   **🖼 Choose photo** picks one already taken (or a screenshot) from Photos; **📋 Paste** adds a picture you copied
   (see below). Saving records the expense in your books.
3. **+ Add travel time**: one entry per day. Type the hours, or the **Start** and **End** times and the **Breaks**
   (lunch, fuel stops, all added up, like 1:15); the hours are worked out (7:30 AM to 5:45 PM less 1:15 = 9:00). A drive
   past midnight counts into the next morning. **Save, then next day** keeps the times and moves to the next date, so a
   three-day trip is three quick entries. It's billed by the same shares, at the rate you pick on the invoice.
4. A cost that shows up later (tolls two weeks after the trip): open the trip and add it. It waits on each project's
   list until it's billed. To correct a cost, press **edit**; the old one is voided and the corrected one takes its
   place, with its photos. A cost already on an invoice can't be changed until that invoice is edited or voided.

5. **Pick a trip** in the **Trip** pull-down at the top of Trips (newest first). Its projects and their shares come
   first, then one grid of **Entries** by date: each cost and day of travel time with **view | edit | delete**. What
   your phone sent for the trip is in the same grid, marked **from the road · not in books**. **edit** on one of those
   opens it in the form; check it, change anything, and **Save to books** puts it in your books with your changes and
   its receipt photos. **Accept all** puts all of the trip's waiting entries in at once (choose the expense account and
   what paid for them first). In **From the road**, each trip also has **Accept all** and **Open trip to edit**.
   Each waiting cost has its own **Card** picker: put the airfare and hotel on the card with the travel benefits and the
   rest on the **Paid with** card. zAccountant remembers the card you last used for each kind of cost (Airfare, Lodging…)
   on this computer and starts there next time; the grid shows the card each saved cost was paid with.
6. **Add projects** under the trip's project table: type part of a project number or name (**NM**, **2601**), tick the
   ones the trip served and press **Add to this trip**. If it isn't there, **+ New project…** makes it (number, name,
   customer) and adds it. The trip is then split evenly across all its projects; press **edit** to set other shares.
   In the Entries grid a dashed line marks where each new day of the trip starts.
   The project table holds each project's **percent of each kind of cost**: **Air**, **Hotel**, **Rental car**, **Rest**
   (meals, tolls, mileage, other) and **Travel time**. Type in the boxes and press **Save shares**: for example one client
   pays 100% of the air and meals (Rest) and two clients split the hotel and rental car 50/50. When you type a percent,
   the projects in that column you haven't typed in yet share what is left evenly (three projects, type 50 → the other
   two become 25 and 25) until you type theirs. The **Total** row shows
   each column's sum; under 100% leaves the rest unbilled, over 100% is refused. Each invoice's **Pull in unbilled time
   and costs** then bills every cost at its column's percent (a 0% project gets no line for it). Once a project has
   billed part of the trip, its percents stay as billed.
   **delete** on a cost voids it (its entry is reversed, kept on record); on a road entry it dismisses it.

**A trip planned ahead: bookings.** A trip two weeks out can be made now (its first day can be any future date), and
the flight, hotel and rental car put on it as you book them. Open the trip and press **+ Add booking** under
**Bookings**: pick **Flight**, **Hotel**, **Rental car** or **Other**, then who it is with (Southwest, Hilton, Avis),
the confirmation number, the dates (Depart / Return, Check in / Check out, Pick up / Drop off), times if you like, the
price if you know it, and details (flight numbers, the hotel's address). A booking is your plan, **not money**: nothing
goes in your books when you add it. When you pay for it (airfare usually the day you book, a hotel or car at the end of
the stay), press **paid** on its row: the cost form opens filled in from the booking; check the amount (taxes are often
added at check-out), save, and the booking shows **paid** with what you paid. **cancel** marks a booking cancelled (it
stays on the trip, crossed out); **book again** undoes that. In the Trips list a trip that hasn't started says
*coming up* and how many bookings it has.

On each project's invoice, **⏱ Pull in unbilled time and costs** lists its share of every trip cost and travel hour.
Each line bills the full cost × the share (quantity 0.8 for 80%), so the client can see both. To bill a different
share on one invoice, type another quantity on that line.

### Your phone on the road

The **Road page** lets you jot down trip costs, receipt photos, travel time and new project numbers on your phone
while you travel, even with no signal, without signing in to your books on the phone.

1. At your desk: **Trips → Your phone on the road**, type the phone's name and press **Make a road key**. A QR code
   appears (shown once). Point the phone's camera at it and open the link. On an iPhone, press **Share → Add to Home
   Screen** so it opens like an app. (No camera handy? **Copy link**, send it to yourself, and paste it into the Road
   page's box.)
2. On the road: **+ New trip** (name, dates, the projects it's for; type new project numbers like *2610 Garcia Barn*
   one per line), then **+ Cost or receipt** (Airfare, Rental car, Lodging, Meals, Per diem, Tolls, Mileage, Other; the amount,
   the miles and rate, or the days and rate per day; receipt photos: **📷 Take photo**, **🖼 Choose photo** from Photos, or **📋 Paste**) and **+ Travel time** (one per day: hours, or start, end and breaks; **Save, then next day**). Everything is saved on the phone first and sent when
   there is signal. The top of the page says how many are waiting; **Send now** sends them at once.
   **Planning a trip ahead:** make the trip with its future dates, then **+ Booking** for the flight, hotel and rental
   car (who, confirmation number, dates and times, price if known, details). The **Trip** pull-down lists trips under
   **Coming up** (soonest first) and **Now and earlier**. The trip's **Trip plan** card shows every booking, the ones
   made at your desk too, with the confirmation numbers handy at the counter. When you pay, press **Paid: record the
   cost** on the booking: the cost form opens filled in, and the booking is marked paid once the cost is accepted.
3. Back at the desk: **Trips → From the road** lists what arrived. Choose the expense account and what you paid with,
   then **Accept** the new trip first (its projects share it evenly; open the trip to change the shares), then its
   bookings (nothing to choose; they go on the trip, not in the books), costs and travel time. **Dismiss** anything that shouldn't go in the books. On the phone each item then says
   *In the books*; **Clear items already in the books** tidies the list.

**The buttons.** The Road page opens on seven coloured buttons, one for each job: **Payment** (green, a
check you received), **Trip** (orange: choose a trip for its costs and receipts, or start one with **+ New trip**, or
**+ Plan trip** for one ahead; trips coming up are at the top of the trip list), **Costs** (blue, a shortcut straight to a new cost or receipt dated
today: its date puts it on the trip that covers that day, or on a new day run), **Time** (purple, your day in blocks: travel, site and office), **Equipment** (teal) and
**Supplies** (amber) for things you buy that aren't on a trip, and **Projects** (raspberry) to look a project up or add one. Each button opens its own
screen; **‹ Home** at the top, or the phone's own Back, returns to the buttons.

**Time in blocks.** Tap **Time**, pick the **Day**, and add the day one block at a time: **+ 🚗 Travel**, **+ 🏗️ Site**
or **+ 📐 Office / drafting**. Type the **Start** and **End** (or just the hours), choose the project, and add a note
if you like. **Save, then next block** starts the next block where this one ended, on the same project; lunch and
breaks are simply the gaps between blocks. A travel block between two jobs can be **Split with** the next project.
**First project's share (%)** starts at 50; type another whole percent or tap **60/40**, **70/30** or **75/25**. The
line under it shows the minutes each project gets (70% of a 1:01 drive is 0:43 and 0:18, rounded to the nearest
minute, the first ending where the second starts). Office or drafting time
may have no project (general office). Travel for a trip can go on the trip instead. The list shows the day's blocks
and the **Day total**. At your desk, **Trips → From the road** lists them under *Time on projects*; **Accept** makes
each block a time entry on its project (a split block makes two), ready for the timesheet and payroll.

**Fixing something before it goes in.** Every item in *From the road* (and in *Bought on the road* on Bills) has a
**Fix** button beside Accept and Dismiss. It opens the item as the phone sent it: date, start and end times or hours,
project, kind, notes, amount. **Save and accept** puts it in the books with your changes; **Save, accept later** keeps
it waiting with them. If **Accept** or **Accept all** is refused (for example *more than 24 hours on* a day), the item
that caused it opens in Fix by itself with the reason in red, and nothing goes in until it is right. A time block
whose end is earlier than its start (8:28 PM to 11:15 AM) is flagged in red: it counts as running past midnight, which
is nearly always AM and PM mixed up. The phone now asks before saving one of those (tick *Yes, it ran past midnight*)
and warns when a block overlaps another the same day. On an iPhone an empty time box fills in the time it is now, so
check both times before saving.

**Projects from the field.** Tap **Projects**. Projects are listed by number, highest first (26-148 above
26-147), so the numbers already taken are easy to see; type in **Find a project** to search
by number, name, customer or street (*2601*, *smith*, *buda* all work, and it works with no signal, from the phone's
saved copy of the list). Tap a project to see its number, customer and site address, **📍 Map** to open the site in
Maps, or **+ Time on it** to start a site block on it. **+ New project** has the same boxes as the desk's
**Add project**: **Number** (leave it empty and it is taken from the front of the name: *2610 Garcia Barn* → 2610; the form shows
the **Next free number** after your highest one, already filled in, *26-148* → *26-149*; type over it when you need
another; in January it starts a new year's series, *26-148* → *27-001*; it warns at once in red if the number is
already used),
**Name**, **Customer** (one from your list, **+ New customer…** to type a new one, or None) and **Site address**.
**Add project** puts it straight onto your project list (a project isn't money, so it doesn't wait in *From the road*);
it then says *On the list*, and every project box on the phone and at the desk offers it. A name already on the list
just opens that project. With no signal it waits on the phone under *Waiting to be added* and goes in when signal
returns. Adding projects needs a role that may add them at the desk (Owner, Accountant, Bookkeeper, or a
custom role with invoices, timesheet approval or admin); a new customer needs invoices or admin. Closed projects
aren't listed; reopen one at your desk.
**Typing projects on a trip.** In a trip's *New projects* box, put one project per line. A line that is only numbers,
like *26-147, 26-148*, counts as those projects: the ones already on your list are used, never a new project made
from the whole line. On the Projects screen, add one project at a time.
**Fixing a project or its customer.** On an open project, **✏️ Edit project** opens the same form, filled in: fix the
number, name, customer or site address (*Austin, Texas* → *3204 Stirrat*) and **Save**. **✏️ Edit customer** changes
the customer's name, phone, email and address; every project for that customer shows the change. The customer's
phone and email show on the project as links: tap to call or write. These changes are made at once, so they need
signal. Editing a project needs the same role as adding one; editing a customer needs invoices or admin as well.
**Customers from the field.** At the top of the Projects screen, **👤 Customers** lists your customers A to Z; type a
name, phone, email or street to find one. Tap a customer to see their phone, email, address and open projects, and
**✏️ Edit customer** to change them, even a customer with no project yet. **📁 Projects** goes back to the projects.
(The Customers button shows only for a role that may change customers.)

**Equipment and supplies bought on the road.** Batteries and markers for a job, survey stakes, a new laser level:
tap **Supplies** (used up) or **Equipment** (lasts), then **+ Supplies bought** or **+ Equipment bought**. Type the
amount, the store, what it was and, if you like, the project it was for. A project that isn't on the list yet:
choose **+ New project…** at the top of the project box. The new project form opens; press **Add project** and you
come back to the purchase with everything you typed (and the photos) still there and the new project picked. **Cancel**
or the phone's Back button also brings you back, with nothing changed. With no signal the project waits on the phone
and you pick it later. The same choice is in the Time screen's project box. For equipment, add the serial or model number:
it goes on your equipment list. A receipt photo is optional for small supplies (the card statement shows the store),
but keep one for equipment and anything large. At your desk, **Bills → Bought on the road** shows what arrived:
equipment starts on **1500 Equipment** (it stays on your books as something you own), supplies on **6200 Office
Supplies** (an expense). Change the account on the row if you like (your CPA may prefer small tools as an expense),
choose what it was paid with, and press **Accept**. **Equipment list** shows every piece of equipment on the books,
with its serial number and total. When the card's statement comes into Banking, **Match** the Home Depot line to the
purchase so it isn't counted twice. **void** on a row reverses it (returned, or entered by mistake).

**Hiding amounts from people nearby.** The eye button at the top right blurs every dollar amount on the page, and the
receipt and check photos, so someone looking over your shoulder can't read how much you deposited or spent. An amount
you type shows as a smudge while it is hidden; it is saved exactly as typed. Amounts start hidden, and the phone
remembers your choice. Tap the eye to show them, tap again to hide them.

**A screenshot or an emailed receipt as the receipt photo.** Take the screenshot, tap its little picture in the
corner, then **Share → Copy** (or press and hold a picture in an email or web page and choose **Copy**). Then tap
**📋 Paste** on the cost; Safari shows a small **Paste** bubble, tap it. Screenshots are also in Photos, so
**🖼 Choose photo** works too. The same three buttons are on payment photos (checks and remittances). If Paste finds no
picture, a red note says so; it goes away once a photo is added, when you tap it, or after 10 seconds.

**Let the receipt fill in the cost.** On a new cost, the first receipt photo you take, choose, paste or drag in is
read for you: the amount, the date, who was paid, the kind (airfare, hotel, rental car…) and a few words on what it
was fill in by themselves, in a few seconds. Only empty boxes are filled; anything you already typed stays. Check
what it filled in, then **Save** as usual: nothing goes in the books until you do. **✨ Fill in from the receipt**
reads the newest photo again (handy after you add a clearer one). It works the same at your desk in **Trips → + Add
cost**, where you can also drag a receipt picture from an email or your desktop onto the photo box. Reading needs
signal; with none, type the cost in, or tap the button later. A receipt in another currency is read as printed:
change the amount to dollars. (This shows only once zAccountant has turned receipt reading on for the site.)

**The card it was paid with, and the trip, from the receipt.** The reading also picks up the last four digits of
the card printed on the receipt (like "MASTERCARD 7413") and puts them in **Card it was paid with**. At the desk, the
cost's **Card** is then set to the card account that has those digits. Tell each card account its numbers once:
**Accounts →** the card **→ Card numbers**, the last 4 digits of every card it has had, separated by commas (like
"2210, 7413"). When a card is lost or stolen and the bank sends a new number, add the new one and keep the old: receipts
from either still land on the same account. (An account with no card numbers is matched by digits in its name, like
"Mastercard 7413".) If no account has the digits, or two do, you choose the card yourself, and a note says so. On a restaurant receipt the amount is what went on the card, tip included ($37.71 + $9.43 tip = $47.14).

On **Trip**, **📷 A receipt** works before you choose a trip: the receipt's date picks the trip whose days cover
it. If no trip covers that day, the cost goes on a new **day run**, a one-day trip (no overnight stay) named like
"Day run 05/06/2026 · Shell". Every box, the trip included, can be changed before you press **Save**.

**No receipt at the pump?** Photograph the pump's display instead ("This Sale" and "Gallons"). The amount, the
gallons and the station brand (when its logo is on the pump) fill in; the date is when the photo was taken, read from
the photo itself. The message also shows the price per gallon it works out to (15.177 gal for $57.06 is $3.760 a
gallon), so a misread digit stands out, and it says so when glare or a scratch made the amount hard to read. Where you
were is not looked up: type the station's name if the pump doesn't show it. Since you're standing at the pump, Road asks right away for what
the photo didn't show: a note at the top of the form lists it (the station's name, the card's last 4 digits, an amount
to check), those boxes are outlined, and the cursor goes to the first one.

**Your receipt photos are kept.** Every receipt or pump photo stays with its cost in zAccountant (made smaller, about
300 KB, still easy to read), goes into the nightly off-site backup and the book file, and opens from the cost at the
desk: that is your proof for taxes.

**Checks received on the road.** Tap **+ Check received** (no trip needed): the date, amount, who paid, the check
number, the invoice number(s) it pays (like 26-124, 26-130), a note (where you deposited it) and photos of the check
and the remittance. At your desk, **Sales → Checks from the road** shows it with the invoices it found. Press
**Record payment**: Receive payment opens with the customer, date, check number and amount filled in and spread over
those invoices. Choose the deposit account and save; the phone's photos are saved with the payment, and the phone
shows "In the books". Typing just the project number (2601) also finds that project's unpaid invoices (2601A, 2601B).
If the name on the check isn't your customer's name (an owner, a parent company or an insurer paid), that's fine: the
payment goes on the customer and invoice you choose, and the name on the check is kept in the memo.

No invoice number on the check (or the wrong one)? The form shows the phone's photo of the check (click it to make it
bigger) and **Find the invoice**: it lists every unpaid invoice, those owing exactly the check's amount first, and starts
with whatever the phone typed in the invoices box. Type part of an invoice number, a customer, project or person's name,
a word from the invoice's lines, or an amount, and press **Use this** beside the right invoice. A small typo is fine
("williiam" finds Williams). If nothing matches, you still see the whole list. You can also just choose the customer:
the check's amount goes on their unpaid invoices, oldest first, and you can change the amounts. A payment always goes
on an invoice, so if the invoice isn't in the books yet, enter it first (or drop its PDF on Sales); the check waits in
Checks from the road until you record it. When the check's payer is a short form of your customer's name ("Nhwic" for NHWIC
Warranty), that customer is chosen for you.

Several checks already matched to their invoices? Choose the **Deposited to** account at the top of Checks from the
road and press **Record all matched checks**. It lists each check and its invoices for you to confirm, then records
them all; the ones that need fixing stay for Record payment one at a time.

**Dismissed something by mistake?** Under each road list (Sales for checks, Bills for equipment and supplies, Trips for
the rest) a folded card, **Dismissed … from the road**, lists what was dismissed in the last 120 days. Press
**Restore**: the item goes back in the list waiting, exactly as the phone sent it, and you accept it the usual way.
Nothing dismissed was ever in the books, so restoring changes no numbers until you accept it.

**Fixing something already sent.** Each item on the phone has a **change** link until it is accepted at the desk:
it opens the same form, filled in (a wrong date, the hours, the amount). **Save** sends the change, and the desk sees
the corrected item. A new cost or day of travel always starts on today's date; check it if you are entering an
earlier day. Once an item says *In the books*, the phone can no longer change it; fix it at your desk instead:
**Trips →** the trip **→ edit** on the cost or the day of travel time (or **Sales** for a check's payment).

The road key can't see your books or change anything already saved; it can only add to the *From the road* box, and
add a new project (when your role may add projects).
It works for 90 days. Lost the phone? **Trips → Your phone on the road → turn off**.

### Mileage from MileIQ

MileIQ emails a monthly report. Choose **Download as CSV** in that email (the PDF can't be read), then in
**Trips → Import from MileIQ** pick the file. You see every drive, a day at a time:

- **Business** drives are ticked. Personal, commute, medical and charity drives are shown but never imported.
- Each drive is put on the trip whose dates cover it (a Midland trip on Oct 8 gets that day's drives); the rest go on a
  new trip, *Local driving, October 2026*. Change any drive's trip, or tick several and **Put the ticked drives on** a trip.
- Choose the expense account (*Vehicle Expense*) and what paid for it (your own car: an owner account like
  *Owner's Capital*). The rate per mile comes from the file; type another to change it.

**Import** posts one mileage cost per trip per day, with MileIQ's own dollar figure (each drive rounded to the cent,
then added up), so the total matches MileIQ's report to the penny. Tolls and parking in the file become their own costs.
Importing the same file again, or next month's, never brings a drive in twice. Then open the local-driving trip and
add the projects it was for, with their shares, so their invoices can bill it.

### Projects

**Sales → Projects** lists your projects (the same list as the jobs on the Time tab): number, name, customer and site
address, newest first: the **Added** column shows the day each project went on the list, so new work is at the top.
Click **Added**, **Number**, **Project** or **Customer** at the top of the list to sort by it (the faint ⇅ beside each
shows it can be sorted; click again to reverse the ▲/▼); *Project* sorts by the name without its number, so 2601 Smith
Residence sorts under S. The choice is remembered on that computer. **+ New project** adds one; a customer that isn't on the list yet can be made right there with
**+ Add new customer…** in its Customer list. While writing an invoice, **+ Add new project…** in the invoice's Project
list does the same without leaving the invoice (it fills in the project block and number).

**Deleting a project made by mistake.** Press **delete** on its row. A red box above the list says what still uses it
and asks before anything is deleted:
- *Nothing uses it*: press **Delete** and it is gone (the audit trail keeps a note of what was deleted).
- *A trip share, time entries, purchases or road items use it*: choose the project they belong on in **Move them to**
  and press **Move them, then delete**. If a trip should really be split between two projects, open the trip instead,
  add the right projects with their shares, give the mistaken one 0%, and then delete it.
- *An invoice or bill names it* (shown in red): those are never moved for you. Edit that invoice or bill to pick the
  right project, then press delete again. Or just **close** the project: it drops off every pick list.

**Two projects for one job? Merge them.** Sometimes the same job ends up on the list twice (say 26-143 and 26-151 for
one insurance claim), and the trip costs land on one while the office time lands on the other, so neither invoice can
pull in everything. Press **merge** on the row of the one you *don't* want, and choose the project to **Keep** in the
box that opens. Before anything changes, the box lists what will move: time entries, trip shares, purchases, items
waiting from the road, invoices and bills. Press **Merge into …** and it all moves in one step.
- An invoice or bill is never changed in place, so each one is re-saved the way **Edit** does it: the old copy is
  voided and a corrected copy with the same number, date, lines and amounts names the project you kept. Payments move
  with it. Your totals don't change.
- The empty project is then deleted. If void invoices or bills still name it (including the old copies the merge just
  voided), it is **closed** instead: it drops off every pick list, and the history still shows what it was.
- If both projects are on the same trip and part of that trip is already billed, the box says so and won't merge: open
  the trip, give one of them 0% (or void that invoice), then merge.

**The next phase of a job: [+].** Press **[+]** at the end of a project's row (after edit, close, merge, delete) to
start its next phase. The new-project form opens with the next letter on the number, so 1234 becomes **1234A**, and
the next time **1234B** (pressing [+] on 1234A gives 1234B too). The name follows the number (1234A Smith Residence),
and the customer and site address are copied. Change anything you like, then press **Add project**. A letter already
used is skipped. On the Road page, open the project and press **➕ Next phase**.

**"This looks like a project you already have."** When you add a project whose name has the same claim number
(like OK007208-01) or whose site address has the same street as one already on the list, zAccountant shows it and asks
first, at your desk and on the Road page. Press **Go back** to use the one you have, or **Add it anyway** (a second
claim on the same house can rightly be its own project).

To add many at once from your project folders:

1. In File Explorer, open the folder that holds your project folders and select them (Ctrl+A for all).
2. Hold **Shift**, right-click one of them, and choose **Copy as path**.
3. In Projects, open **Add projects from your folder names**, paste, and press **Check the list**. Each folder name
   is read as *number customer, reference, street, city, state note*: "26-005 Fields, Sierra Homes, 989 Earle Oak
   Ave., Bulverde, TX" becomes project **26-005 Fields, Sierra Homes**, customer **Fields**, site address
   **989 Earle Oak Ave. / Bulverde, TX**. Anything after the state ("DIR", "- XO Opinion") stays in the project
   name. A name with no comma ("26-007 Trophy Oak") stays as it is, and divider folders ("26-010 -------") are
   skipped. The list shows what was read before anything is saved.
4. Customers are matched to your customer list by name; tick **Add customers that aren't on the list yet** to add
   the rest (or pick one customer for all of them). Projects already on the list only get what they're missing
   (customer, site address, the shorter name); nothing you filled in is changed. Then press **Add … new projects**.

## 6. Banking

1. **Import** a statement downloaded from your bank's website as **CSV** or **QFX/OFX**, or the monthly statement
   **PDF**. Importing the same dates twice is safe: repeats are skipped. Keep to one kind per month, because a PDF and
   a CSV word the same transaction differently and both would come in.
   - With a PDF, the preview lists every row and checks it against the statement: the beginning balance plus the rows
     must come to the ending balance. If it doesn't, a red note says so (a row may be missing or misread); compare the
     list with the paper statement before you import.
   - If a row can't be told as a deposit or a withdrawal, nothing is imported. Download a CSV for that month instead.
   - A scanned (photographed) statement has no text to read; use the bank's own PDF or CSV.
2. **Review** each line under *To review*:
   - **Add**: choose what it was for, and it's recorded.
   - **Match**: it's already in your books (for example a customer payment you recorded). Link them so it isn't
     counted twice.
   - **exclude**: not a real transaction. **undo** puts a line back.
   - **Same payee, many lines** (ATMOS, BLUECOSMO every month): choose the account on one, and every other waiting
     line from that payee gets the same account ("same as the other ATMOS ENERGY line"). The date and transaction code
     a card prints before the name are ignored. Check them, then **Add all … with an account chosen** adds them in one go.
   - **always use this for "atmos"** under the line you chose makes a rule, so next month's statement arrives with
     that account already chosen.
3. **Rules** suggest an account when the description contains certain words ("home depot" → Materials). You still
   confirm each one. **edit** changes a rule's words, direction, amount range or account; it affects suggestions from
   then on, never lines already added.
4. **Reconcile monthly:** enter the statement date and ending balance, tick every item on the statement, and press
   finish when the difference is $0.00. Reconciled items are locked. Found a mistake afterwards (a wrong tick, a
   mistyped ending balance)? **reopen** beside "Reconciled through" opens the latest one again with its ticks; fix it
   and finish again. Only the latest, only while its month is open, only for someone who may close the books, and the
   reason you give is kept in the audit trail. **cancel** on one in progress throws it away.
5. **Imported the wrong file** (or into the wrong account)? Under **Recent imports**, **undo import** removes its lines
   still waiting for review, so you can import it again. Lines already added or matched stay; undo those first.

## 7. Reports

| Report | Answers |
|---|---|
| Balance Sheet | what the business owns and owes on a date (Assets = Liabilities + Equity) |
| Profit & Loss | income minus expenses for a period |
| Cash Flow | why cash went up or down: operations, equipment, loans and owner money |
| Trial Balance | every account's balance; what your accountant asks for |
| AR / AP Aging (on the Sales and Bills tabs) | who owes you, whom you owe, and how late |
| Tax Summary | income and expenses on the lines of your federal return (Schedule C, 1065, 1120-S or 1120) |
| 1099-NEC | what each vendor marked 1099 was paid in a tax year, and who needs a form |
| W-2 / W-3 (payroll role) | each employee's W-2 boxes for the year, and the W-3 totals |

**Compare with** "the period before" or "a year earlier" shows both side by side, with the change in dollars and
percent. **Download CSV** opens in Excel. **Print / Save PDF** prints only the report. Each statement shows "✓ This
report ties out" when its own check passes. If you ever see ⚠, please send a 🐞 Beta feedback report.

**Tax-ready** (the last three reports) gives your tax preparer totals; nothing is filed or printed as a form.
- **Tax Summary** uses the type of business you chose at setup to pick the return. Each income and expense account
  has a *tax category* (advertising, rent, wages…) that puts it on a line. Ones marked *suggested* are our guess from the
  account's name: check each and change it in the list beside the account, or press **accept all suggestions** to keep
  them. Some items go elsewhere (interest income to Schedule B or Schedule K, asset sales to Form 4797) and are listed
  separately. Meals are shown in full; generally half is deductible. Line numbers follow the IRS's 2025 instructions.
- **1099-NEC**: pick the tax year. A form is needed for each vendor marked 1099 (Bills → Vendors) paid **$600** or more in
  2025, or **$2,000** or more from 2026, by cash, check or ACH. Card payments are left out: the card company reports them
  on a 1099-K. You still need each vendor's tax ID from their Form W-9. *Worth a second look* lists vendors not marked
  1099 who were paid over the amount.
- **W-2 / W-3**: boxes 1–6, box 12 code D (401(k)) and the state boxes, by pay date. Box 12 DD and box 14 are not
  tracked yet.

## 8. Settings

- **Company** (owner): the company's name, home state and the month its fiscal year starts. The home state can't change
  once a paycheck has been run (the payroll taxes already filed depend on it), and the fiscal-year start can't change
  while any period is closed (reopen first). Each change is kept in the audit trail.
- **People with access:** the person creates a zAccountant account first. Then add them by email and choose a
  role. **change** or **remove** them later.
- **Roles:** five are built in. **+ New role** makes a custom mix, for example a project manager who sees reports and
  approves timesheets but doesn't record transactions.
- **Departments:** group people (Accounting, Engineering, Field). A department's approver approves its timesheets.
  **rename** changes its name (its members stay); **delete** only when nobody is in it.
- **Invoice letterhead and logo**, **Late charges**, **Invoice rates and items:** see section 4.
- **Back up your books:** while zAccountant is in alpha testing, keep your own copy.
  - **Download the book file** (owner only) gives one `.zacc` file with everything: transactions, invoices and bills
    line by line, customers, vendors, employees (without Social Security numbers), timesheets, trips, receipt and
    check pictures, and the audit trail. Each part carries a fingerprint (SHA-256) in `manifest.json`, so a damaged
    copy shows. It is an ordinary .zip: rename it to `.zip` to look inside. Keep one copy at hand and one elsewhere.
  - **Download chart of accounts** and **Download all transactions** give the two spreadsheets that rebuild the books:
    make a new company and import them (Accounts → Import), the chart first, then the transactions. Every report
    comes back the same. (They are also inside the book file, in its `import` folder.) Anyone who can see the books
    can download them.
  - **For QuickBooks Desktop (.iif)** and **For QuickBooks Online (.csv)**: for moving to QuickBooks, or for an
    accountant who works in it. Desktop: File → Utilities → Import → IIF Files (accounts come along). Online: import
    the chart of accounts first (Settings → Import data → Accounts), then Journal entries. Every transaction arrives
    as a journal entry, so the balances match; invoices and bills arrive as totals, not line by line.
- **Close the books:** after a month or year is final (usually after the bank is reconciled and your accountant is
  done), close through its last day. Nothing dated on or before that day can be added or changed. Only the owner
  can reopen, with a two-step code and a reason, and that is logged.
- **Audit trail:** every change is written to a tamper-evident log. **Verify audit trail** checks every record.
  **Run full check now** also proves the trial balance and balance sheet balance; this runs every night by itself.

## 9. Accounts and importing your books

- **Chart of accounts:** the list of buckets. **Add account** for a new bank account, credit card, vehicle, or an
  expense you want tracked separately. The type decides where it appears on the reports. Click an account to see
  its **register**: every transaction with a running balance. **Rename** (beside the account's name in the register)
  changes only the name, e.g. *1000 Checking* → *Chase Checking 4321*; past transactions follow it. **Kind** moves it
  within its type (an expense to *Cost of goods sold*, an asset to *Bank or cash account*); reports regroup at once.
  Built-in accounts (Accounts Receivable, payroll liabilities…) keep their kind. An account with bank activity stays a
  bank account.
- **Turn off** an account you no longer use (a closed bank account): it leaves the pick lists but keeps its history in
  every report. It must be at $0.00 first, and no bank rule, recurring entry or invoice item may still use it (the
  message says which). **Turn back on** reverses it. Accounts are never deleted, so old reports always add up.
- **More than one checking or savings account:** the standard chart has 1000 Checking and 1010 Savings. Rename those to
  your bank names, then **Add account** for each other one: number 1020, 1030… (any free number from 1010 to 1099),
  type *Asset*, kind *Bank or cash account*. Each then appears in Banking, Record a transaction and the "paid from" lists.
- **Importing from QuickBooks or Excel** (Accounts → Import), in this order:
  1. **Chart of accounts:** QuickBooks Reports → Account List → Export, or fill in our template.
  2. **Opening balances:** a trial balance as of the day before you start in zAccountant.
  3. **Transactions** since then: QuickBooks Reports → Journal → Export, or an IIF file.

  Each file is checked first, and you see what it holds. Nothing is saved until you press **Import**, and every
  import can be undone.
