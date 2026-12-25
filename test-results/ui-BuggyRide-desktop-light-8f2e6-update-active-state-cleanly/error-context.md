# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui.spec.ts >> BuggyRide | desktop | light >> tab transitions update active state cleanly
- Location: tests\ui.spec.ts:83:7

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - button "Back to Home" [ref=e6] [cursor=pointer]
    - group "Theme switcher" [ref=e10]:
      - 'button "Theme: Light" [ref=e11] [cursor=pointer]'
      - 'button "Theme: Dark" [ref=e18] [cursor=pointer]'
      - 'button "Theme: System (Auto: Light)" [ref=e21] [cursor=pointer]'
  - generic [ref=e25]:
    - generic [ref=e26]:
      - generic [ref=e27]:
        - generic [ref=e28]:
          - generic [ref=e36]:
            - generic [ref=e37]: BuggyRide
            - text: Campus Mobility Network
          - generic [ref=e38]: Gate 1 · Haldwani
        - generic [ref=e39]:
          - heading "Two wheels. One campus. No empty seats." [level=1] [ref=e40]
          - paragraph [ref=e41]: Strictly restricted to verified university students, department faculty, and campus gate security patrol.
        - generic [ref=e46]:
          - generic [ref=e47]:
            - generic [ref=e48]: Quick-exit pass
            - generic [ref=e49]: GP-2419
          - paragraph [ref=e50]: 15:00
          - paragraph [ref=e51]: Forgot helmet · Outer two-wheeler lot
          - generic [ref=e52]:
            - generic [ref=e53]: Aarav Sharma · 21041042
            - generic [ref=e54]: Gate 1
        - generic [ref=e61]:
          - generic [ref=e62]: What you get
          - list [ref=e66]:
            - listitem [ref=e67]:
              - generic [ref=e73]:
                - strong [ref=e74]: Spare helmet, always.
                - text: Bike and buggy pooling with ISI spare helmets and ₹30–₹60 UPI splits.
            - listitem [ref=e75]:
              - generic [ref=e79]:
                - strong [ref=e80]: 15-minute gate pass.
                - text: Left your helmet on the bike? Get a ticking QR pass for Gate 1.
            - listitem [ref=e81]:
              - generic [ref=e85]:
                - strong [ref=e86]: Guard and buddy sync.
                - text: Security sees every exit, and your ride buddies see your route.
      - generic [ref=e87]:
        - generic [ref=e88]: Amrapali University · Kaladhungi Road
        - generic [ref=e92]: Gate 1
    - generic [ref=e94]:
      - generic [ref=e95]:
        - generic [ref=e96]:
          - button "Sign In" [ref=e97] [cursor=pointer]
          - button "Create Account" [ref=e98] [cursor=pointer]
        - generic [ref=e99]:
          - generic [ref=e100]: "I am a:"
          - generic [ref=e101]:
            - button "Commuter / Student" [ref=e102] [cursor=pointer]
            - button "Driver / Partner" [ref=e103] [cursor=pointer]
            - button "Gate Security" [ref=e104] [cursor=pointer]
      - generic [ref=e105]:
        - generic [ref=e106]:
          - generic [ref=e107]: Email Address
          - textbox "name@amrapali.ac.in" [required] [ref=e112]
        - generic [ref=e113]:
          - generic [ref=e114]:
            - generic [ref=e115]: Password
            - button "Forgot Password?" [ref=e116] [cursor=pointer]
          - generic [ref=e117]:
            - textbox "••••••••••••" [required] [ref=e121]
            - button [ref=e122] [cursor=pointer]
        - button "Sign in with Email Magic Link" [ref=e127] [cursor=pointer]
        - button "Sign in to BuggyRide" [ref=e128] [cursor=pointer]
        - button "Continue with University Google Workspace (.edu)" [ref=e130] [cursor=pointer]
```