Feature: Theme preference

  Scenario: Use the light theme
    Given I am on the sign-in page
    When I switch to light mode
    Then the light theme is applied

  Scenario: Use the dark theme
    Given I am on the sign-in page
    When I switch to dark mode
    Then the dark theme is applied

  Scenario: Respect my saved theme
    Given my saved theme preference is dark
    When I open the sign-in page
    Then the dark theme is applied
    And the saved theme was applied before hydration without a flash
