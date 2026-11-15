Feature: Appium session
  As a QA engineer
  I want to check that an Appium session starts with My Demo App
  So that I know the framework and the local environment are ready on each platform

  Scenario: The app is open when the session starts
    Then the Appium session runs on the expected platform
    And My Demo App is in the foreground
