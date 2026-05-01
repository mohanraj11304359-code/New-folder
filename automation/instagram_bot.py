#!/usr/bin/env python3
"""
Instagram Automation Bot using Selenium
Performs follow/unfollow actions with human-like behavior
"""

import json
import sys
import random
import time
import argparse
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class InstagramBot:
    def __init__(self, config_path, account_id):
        self.config_path = config_path
        self.account_id = account_id
        self.config = self._load_config()
        self.driver = None
        self.wait = None

    def _load_config(self):
        """Load account configuration from JSON file"""
        try:
            with open(self.config_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Failed to load config: {e}")
            sys.exit(1)

    def _setup_driver(self):
        """Configure Chrome driver with proxy and user agent"""
        chrome_options = Options()

        # Basic settings
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-blink-features=AutomationControlled')
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        chrome_options.add_experimental_option('useAutomationExtension', False)

        # User agent from config or default mobile
        user_agent = self.config.get('user_agent') or \
                     'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15'
        chrome_options.add_argument(f'user-agent={user_agent}')

        # Headless mode for headless browsing
        if self.config.get('headless', True):
            chrome_options.add_argument('--headless=new')

        # Proxy configuration
        proxy = self.config.get('proxy')
        if proxy and proxy.get('ip'):
            proxy_string = f"{proxy['type']}://{proxy['ip']}:{proxy['port']}"
            if proxy.get('username') and proxy.get('password'):
                proxy_string = f"{proxy['type']}://{proxy['username']}:{proxy['password']}@{proxy['ip']}:{proxy['port']}"
            chrome_options.add_argument(f'--proxy-server={proxy_string}')
            logger.info(f"Using proxy: {proxy['ip']}:{proxy['port']}")

        # Initialize driver
        try:
            service = Service()  # Uses chromedriver from PATH
            self.driver = webdriver.Chrome(service=service, options=chrome_options)
            self.wait = WebDriverWait(self.driver, 30)

            # Execute stealth script to avoid detection
            self.driver.execute_cdp_cmd('Page.addScriptToEvaluateOnNewDocument', {
                'source': '''
                    Object.defineProperty(navigator, 'webdriver', {
                        get: () => undefined
                    });
                '''
            })

            logger.info("Chrome driver initialized")
        except Exception as e:
            logger.error(f"Failed to setup driver: {e}")
            sys.exit(1)

    def _human_delay(self, min_seconds=2, max_seconds=5):
        """Random delay to simulate human behavior"""
        delay = random.uniform(min_seconds, max_seconds)
        time.sleep(delay)

    def login(self):
        """Login to Instagram"""
        try:
            logger.info("Navigating to Instagram...")
            self.driver.get('https://www.instagram.com/')

            # Handle cookies popup
            self._human_delay(3, 5)
            try:
                accept_cookies = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Accept')]")
                accept_cookies.click()
            except:
                pass

            # Enter username
            username_input = self.wait.until(
                EC.presence_of_element_located((By.NAME, 'username'))
            )
            username_input.clear()
            username_input.send_keys(self.config['username'])
            logger.info(f"Entered username: {self.config['username']}")

            # Enter password
            password_input = self.driver.find_element(By.NAME, 'password')
            password_input.clear()
            password_input.send_keys(self.config['password'])
            logger.info("Entered password")

            # Click login
            login_button = self.driver.find_element(By.XPATH, "//button[@type='submit']")
            login_button.click()
            logger.info("Clicked login button")

            # Wait for login to complete
            self._human_delay(5, 8)

            # Check for security challenges
            if 'challenge' in self.driver.current_url or 'verify' in self.driver.current_url:
                logger.error("Security challenge detected - account may be locked")
                return False

            # Handle "Save Your Login Info?" popup
            try:
                not_now = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Not Now')]")
                not_now.click()
            except:
                pass

            # Handle "Turn on Notifications" popup
            self._human_delay(2, 4)
            try:
                not_now = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Not Now')]")
                not_now.click()
            except:
                pass

            logger.info("Login successful")
            return True

        except Exception as e:
            logger.error(f"Login failed: {e}")
            return False

    def perform_action(self, target_username, action='follow'):
        """Perform follow/unfollow action"""
        try:
            logger.info(f"Performing {action} on {target_username}")

            # Navigate to target profile
            self.driver.get(f'https://www.instagram.com/{target_username}/')
            self._human_delay(4, 6)

            # Check if profile exists
            try:
                error_page = self.driver.find_element(By.XPATH, "//h2[contains(text(), 'Sorry, this page')]")
                if error_page:
                    logger.error("Profile not found")
                    return False
            except:
                pass

            if action == 'follow':
                # Find and click follow button
                follow_buttons = self.driver.find_elements(By.XPATH,
                    "//button[contains(text(), 'Follow') or .//div[contains(text(), 'Follow')]]"
                )

                if follow_buttons:
                    follow_buttons[0].click()
                    logger.info(f"Successfully followed {target_username}")
                    self._human_delay(3, 6)
                    return True
                else:
                    logger.info("Already following or button not found")
                    return True

            elif action == 'unfollow':
                # Find and click following button
                following_buttons = self.driver.find_elements(By.XPATH,
                    "//button[contains(text(), 'Following') or .//div[contains(text(), 'Following')]]"
                )

                if following_buttons:
                    following_buttons[0].click()
                    self._human_delay(1, 2)

                    # Confirm unfollow
                    try:
                        confirm = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Unfollow')]")
                        confirm.click()
                        logger.info(f"Unfollowed {target_username}")
                    except:
                        pass
                    self._human_delay(3, 6)
                    return True
                else:
                    logger.info("Not following this user")
                    return True

            return False

        except Exception as e:
            logger.error(f"Action failed: {e}")
            return False

    def logout(self):
        """Safely logout"""
        try:
            profile_menu = self.driver.find_element(By.XPATH, "//div[@role='menuitem']")
            profile_menu.click()
            self._human_delay(1, 2)

            logout = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Log Out')]")
            logout.click()
            logger.info("Logged out successfully")
        except Exception as e:
            logger.warning(f"Logout error: {e}")

    def run(self):
        """Main execution flow"""
        success = False

        try:
            self._setup_driver()

            if self.login():
                success = self.perform_action(
                    self.config['target_username'],
                    self.config.get('action', 'follow')
                )

            self._human_delay(2, 4)

        except Exception as e:
            logger.error(f"Bot execution failed: {e}")
            success = False
        finally:
            if self.driver:
                try:
                    self.driver.quit()
                except:
                    pass

        return success

def main():
    parser = argparse.ArgumentParser(description='Instagram Automation Bot')
    parser.add_argument('--config', required=True, help='Path to config JSON file')
    parser.add_argument('--account-id', required=True, help='Account ID for logging')
    args = parser.parse_args()

    bot = InstagramBot(args.config, args.account_id)
    success = bot.run()

    sys.exit(0 if success else 1)

if __name__ == '__main__':
    main()
