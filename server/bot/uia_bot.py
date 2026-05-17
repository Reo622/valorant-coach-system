"""
WeChat UIA Bot - Uses Windows UI Automation to control WeChat 4.x
No DLL injection needed. Works with any WeChat version.

Usage: python uia_bot.py
Requires: WeChat logged in, uiautomation installed (pip install uiautomation)
"""

import time
import sys
import os
import json
import re

try:
    import uiautomation as auto
except ImportError:
    print("ERROR: uiautomation not installed. Run: pip install uiautomation")
    sys.exit(1)

# Add parent dir to path to import our modules
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bot.messageHandler import matchMessage, getWelcomeMessage

# Set global automation speed
auto.SetGlobalSearchTimeout(3)

class WeChatUiaBot:
    def __init__(self):
        self.wechat_window = None
        self.last_processed = {}  # Track last message per chat to avoid double-processing
        self.running = False

    def find_wechat(self):
        """Find the WeChat main window"""
        try:
            # WeChat 4.x window name contains "WeChat" or "Weixin"
            self.wechat_window = auto.WindowControl(Name='Weixin', searchDepth=1)
            if not self.wechat_window.Exists():
                self.wechat_window = auto.WindowControl(Name='WeChat', searchDepth=1)
            if self.wechat_window.Exists():
                print(f"[UIA] Found WeChat window: {self.wechat_window.Name}")
                return True
        except:
            pass
        print("[UIA] WeChat window not found. Is WeChat open?")
        return False

    def get_chat_list(self):
        """Get the chat list control"""
        try:
            # Find the chat list pane
            chat_list = self.wechat_window.ListControl(Name='会话', searchDepth=8)
            if not chat_list.Exists():
                chat_list = self.wechat_window.ListControl(searchDepth=6)
            return chat_list
        except:
            return None

    def get_unread_chats(self):
        """Find chats with unread messages"""
        unread = []
        try:
            chat_list = self.get_chat_list()
            if not chat_list:
                return unread

            items = chat_list.GetChildren()
            for item in items:
                name = item.Name
                # Look for items with unread indicators (red dot, number badge)
                # In WeChat 4.x, unread chats have a specific pattern
                try:
                    children = item.GetChildren()
                    for child in children:
                        child_name = child.Name
                        # Check if this looks like an unread indicator
                        if child_name and re.search(r'\d+', child_name):
                            unread.append({'control': item, 'name': name, 'unread_count': child_name})
                            break
                except:
                    pass
        except Exception as e:
            pass
        return unread

    def read_last_message(self, chat_name):
        """Read the last message from a chat"""
        try:
            # Try to find message text in the chat window
            # The message area typically contains ListItem or Text controls
            msg_area = self.wechat_window.TextControl(searchDepth=10)
            if msg_area.Exists():
                return msg_area.Name
        except:
            pass
        return ""

    def send_message(self, text):
        """Send a text message in the current chat window"""
        try:
            # Find the input Edit control
            edit = self.wechat_window.EditControl(searchDepth=10)
            if not edit.Exists():
                print("[UIA] Cannot find input box")
                return False

            # Clear and type the message
            edit.Click()
            time.sleep(0.2)
            edit.SendKeys('^a')  # Select all
            time.sleep(0.1)
            edit.SendKeys(text)
            time.sleep(0.3)

            # Find and click send button
            send_btn = self.wechat_window.ButtonControl(Name='发送', searchDepth=10)
            if not send_btn.Exists():
                send_btn = self.wechat_window.ButtonControl(Name='Send', searchDepth=10)
            if send_btn.Exists():
                send_btn.Click()
                print(f"[UIA] Message sent: {text[:50]}...")
                return True
            else:
                # Try pressing Enter
                edit.SendKeys('{Enter}')
                print(f"[UIA] Message sent via Enter: {text[:50]}...")
                return True
        except Exception as e:
            print(f"[UIA] Send error: {e}")
        return False

    def send_image(self, image_path):
        """Send an image by copying to clipboard and pasting"""
        try:
            import subprocess
            # Use PowerShell to set clipboard with image
            ps_script = f'''
            Add-Type -AssemblyName System.Windows.Forms
            $img = [System.Drawing.Image]::FromFile("{image_path}")
            [System.Windows.Forms.Clipboard]::SetImage($img)
            $img.Dispose()
            '''
            subprocess.run(['powershell', '-Command', ps_script], capture_output=True)

            # Find input and paste
            edit = self.wechat_window.EditControl(searchDepth=10)
            if edit.Exists():
                edit.Click()
                time.sleep(0.2)
                edit.SendKeys('^v')
                time.sleep(0.5)
                edit.SendKeys('{Enter}')
                print(f"[UIA] Image sent: {image_path}")
                return True
        except Exception as e:
            print(f"[UIA] Image send error: {e}")
        return False

    def click_chat(self, chat_name):
        """Click on a chat in the list to open it"""
        try:
            chat_list = self.get_chat_list()
            if not chat_list:
                return False

            items = chat_list.GetChildren()
            for item in items:
                if item.Name and chat_name in item.Name:
                    item.Click()
                    time.sleep(0.5)
                    return True
        except:
            pass
        return False

    def process_unread(self):
        """Process all unread chats"""
        chats = self.get_unread_chats()
        for chat in chats:
            name = chat['name']
            if not name or name in ['微信', 'WeChat', '订阅号', '订阅号消息']:
                continue

            # Skip group chats (names with commas or specific patterns)
            if ',' in name or '、' in name or '群' in name:
                continue

            print(f"\n[UIA] Unread from: {name}")

            # Click the chat to open it
            chat['control'].Click()
            time.sleep(0.5)

            # Read the last message
            msg_text = self.read_last_message(name)
            if not msg_text:
                print(f"[UIA] Could not read message")
                continue

            # Skip if we already processed this
            msg_key = f"{name}:{msg_text[:50]}"
            if msg_key == self.last_processed.get(name):
                continue
            self.last_processed[name] = msg_key

            print(f"[UIA] Message: {msg_text[:100]}")

            # Match against rules
            result = matchMessage(msg_text)
            if result['matched']:
                if result['reply']:
                    print(f"[UIA] Auto-reply: {result['reply'][:50]}...")
                    self.send_message(result['reply'])
                if result.get('images'):
                    for img in result['images']:
                        img_url = img if isinstance(img, str) else img.get('url', '')
                        if img_url and os.path.exists(img_url.lstrip('/')):
                            img_path = img_url.lstrip('/')
                            self.send_image(img_path)
            else:
                print(f"[UIA] No match - needs manual reply")

    def run(self):
        """Main loop"""
        print("=" * 50)
        print("  WeChat UIA Bot for Valorant Coach")
        print("=" * 50)
        print()
        print("Keep WeChat window open and visible.")
        print("Bot monitors messages and auto-replies.")
        print()

        self.running = True
        self.find_wechat()

        while self.running:
            try:
                if not self.wechat_window or not self.wechat_window.Exists():
                    print("[UIA] WeChat window lost, searching...")
                    if not self.find_wechat():
                        time.sleep(5)
                        continue

                self.process_unread()
                time.sleep(2)

            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"[UIA] Error: {e}")
                time.sleep(5)

        print("[UIA] Bot stopped")

if __name__ == '__main__':
    bot = WeChatUiaBot()
    try:
        bot.run()
    except KeyboardInterrupt:
        print("\n[UIA] Exited")
