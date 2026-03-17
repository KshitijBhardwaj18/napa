1. Any debit transaction (outgoing payment) with amount > 2 std deviations above the rolling 3 month average

2. Any payment that is much larger than typical payment by the user for that merchant/category: 2 std from mean for a
   single merchant and >2.5 std devn for a category

3. Transactions with suspiciously round or repeating amounts. Definition of suspiciously round: exact multiple of $100,
   no decimal places

4. Amount doesn’t fit user’s past pattern in a given category - i.e. for that category, calculate the mean and std. over
   the past say 6 months, and any amount > 2std dev higher or lower than the mean should be flagged

5. Higher than typical frequency of payments to the same merchant/ account: i.e. transaction count over the past month
   is >2 std from the 3-month rolling average monthly transaction count

6. Wire transfers or electronic wallet payments, 3 or more during the span of 1 week

7. Any payment within a 15-day period to the same merchant for the same amount

8. Recurring payments not sent within a certain grace period of the usual due date (3 days after the payment due date)

9. Income payments not deposited past the usual timeframe (3 days after the last monthly or annual payment date)

10. Large activity after period of inactivity (6+ months) in an account

11. Greater than 3 std devn higher than the 30-day moving average of daily credit card or debit card charges, on a given
    day

12. Any charge occurring before 8 am or after 10 pm local time

13. Any transaction with location outside of the user's usual geography, when travel mode is not enabled.

14. Wire transfer from the US to another country, regardless of amount

15. Transactions with merchant locations outside of the user's state when travel mode is not enabled

16. Any payment to a new payee. This rule will only become active after a minimum of 3-months of transaction history is
    built up

17. Potential indicator of cognitive decline - sudden expenditure on a new category of item; Rule: After at least 3
    months' transaction history is built, any transaction belonging to a previously unseen category AND greater than $50

18. 3 or more missed payments on any loans, credit cards, or other recurring bills during a 3 month period

19. Total $ amount of late fees/ low balance fees > $100 over a quarter, or >$150 over a 6 month period

20. Seniors with declining cognitive ability may sign up for new/ unnecessary subscriptions or forgetting to cancel
    subscriptions - RULE: Detect recurring charge from a NEW merchant, same amount

21. RULE: More than 1 overdraft in a month

22. RULE: 5 or more overdrafts in a rolling 3-month period

23. Potential indicator of pressure/ abuse from relatives: Large or frequent cash withdrawals - RULE: any single cash
    withdrawal > 2 STD from the rolling 6 month average; RULE: count of cash withdrawals in a month > 2 STD from the
    rolling 6-month average

24. Large or frequent e-wallet payments (Venmo, Zelle). Same rules as for cash withdrawal

25. Withdrawal from a pre-tax (retirement) investment account

26. Transaction that could not be categorized (category field is empty)

27. Transactions with merchants with MCC 7995 or “gambling” keywords

28. Subscription amount increased >10%. Compare current vs historical subscription transactions
