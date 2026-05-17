"""
WeChatFerry Bridge Service
Connects WeChat via wcferry, communicates with Node.js bot via WebSocket

Usage: python wcferry_bridge.py
Requirement: WeChat installed and logged in
"""

import asyncio
import json
import threading
import time
import sys
import os

try:
    from wcferry import Wcf
except ImportError:
    print("ERROR: wcferry not installed. Run: pip install wcferry")
    sys.exit(1)

wcf = None
incoming_queue = []
running = True

def poll_messages():
    global running
    while running:
        try:
            if wcf and wcf.is_login():
                msgs = wcf.get_msg()
                for msg in msgs:
                    incoming_queue.append({
                        'id': str(msg.id),
                        'type': msg.type,
                        'self': msg.self,
                        'is_group': msg.is_group,
                        'sender': msg.sender,
                        'roomid': msg.roomid,
                        'content': msg.content,
                        'extra': msg.extra,
                        'ts': msg.ts,
                    })
        except Exception:
            pass
        time.sleep(0.8)

def handle_send(data):
    try:
        action = data.get('action')
        target = data.get('to', '')

        if action == 'send_text':
            text = data.get('text', '')
            result = wcf.send_text(text, target)
            return {'ok': True, 'result': result}

        elif action == 'send_image':
            img_path = data.get('path', '')
            result = wcf.send_image(img_path, target)
            return {'ok': True, 'result': result}

        elif action == 'get_contacts':
            contacts = wcf.get_contacts()
            return {'ok': True, 'contacts': str(contacts)[:1000]}

        elif action == 'get_self':
            user = wcf.get_self_wxid()
            return {'ok': True, 'wxid': user}

        else:
            return {'ok': False, 'error': f'Unknown action: {action}'}
    except Exception as e:
        return {'ok': False, 'error': str(e)}

async def handle_client(websocket, path=None):
    global running
    print(f"[Bridge] Node.js connected")

    if wcf and wcf.is_login():
        user = wcf.get_self_wxid()
        await websocket.send(json.dumps({'type': 'status', 'logged_in': True, 'wxid': user}, ensure_ascii=False))
    else:
        await websocket.send(json.dumps({'type': 'status', 'logged_in': False}, ensure_ascii=False))

    async def forward_incoming():
        while running:
            while incoming_queue:
                msg = incoming_queue.pop(0)
                await websocket.send(json.dumps({'type': 'message', 'data': msg}, ensure_ascii=False))
            await asyncio.sleep(0.3)

    forward_task = asyncio.create_task(forward_incoming())

    try:
        async for message in websocket:
            try:
                data = json.loads(message)
                result = handle_send(data)
                await websocket.send(json.dumps({'type': 'result', 'data': result}, ensure_ascii=False))
            except json.JSONDecodeError:
                await websocket.send(json.dumps({'type': 'error', 'data': 'JSON parse failed'}, ensure_ascii=False))
    except Exception:
        pass
    finally:
        forward_task.cancel()

async def main():
    global wcf, running

    print("=" * 50)
    print("  WeChatFerry Bridge for Valorant Coach Bot")
    print("=" * 50)
    print()

    print("[Bridge] Connecting to WeChat...")
    try:
        wcf = Wcf()
        wcf.start()
    except Exception as e:
        print(f"[Bridge] Connection failed: {e}")
        print()
        print("Please ensure:")
        print("  1. WeChat is installed (version 3.9.x)")
        print("  2. WeChat is CLOSED before running this")
        print("  3. Run as Administrator if needed")
        print()
        print("[Bridge] Running in offline mode")
        running = False
        await asyncio.sleep(2)
        return

    if not wcf.is_login():
        print("[Bridge] WeChat not logged in. Please login to WeChat window.")
        return

    user = wcf.get_self_wxid()
    print(f"[Bridge] WeChat connected: {user}")
    print(f"[Bridge] WebSocket: ws://localhost:8765")
    print()

    poll_thread = threading.Thread(target=poll_messages, daemon=True)
    poll_thread.start()

    try:
        async with websockets.serve(handle_client, "localhost", 8765):
            print("[Bridge] Waiting for Node.js connection...")
            await asyncio.Future()
    except KeyboardInterrupt:
        pass
    finally:
        running = False
        print("[Bridge] Stopped")

if __name__ == '__main__':
    try:
        import websockets
    except ImportError:
        print("Need websockets: pip install websockets")
        sys.exit(1)

    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[Bridge] Exited")
