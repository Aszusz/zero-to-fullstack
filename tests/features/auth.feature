Feature: Account access

  Scenario: Create an account
    Given I am on the sign-in page
    When I create an account
    Then I see my task list

  Scenario: Sign in to my account
    Given I have an account
    When I sign in
    Then I see my task list

  Scenario: Sign out
    Given I am signed in
    When I sign out
    Then I see the sign-in page
