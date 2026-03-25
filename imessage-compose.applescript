on run argv
  if (count of argv) is less than 2 then error "Expected a phone number and message text."

  set targetPhone to item 1 of argv
  set messageText to item 2 of argv

  set the clipboard to messageText
  open location "sms:" & targetPhone
  delay 1

  tell application "Messages" to activate
  delay 0.35

  tell application "System Events"
    keystroke "v" using command down
  end tell

  return "ok"
end run
