Feature: Tasks

  Scenario: Add a task
    Given I have an empty task list
    When I add "Plan the release"
    Then I see "Plan the release"

  Scenario: Mark a task done
    Given I have an active task "Plan the release"
    When I mark "Plan the release" as done
    Then "Plan the release" is marked done

  Scenario: Reactivate a task
    Given I have a completed task "Plan the release"
    When I mark "Plan the release" as active
    Then "Plan the release" is active

  Scenario: Remove a task
    Given I have a task "Plan the release"
    When I remove "Plan the release"
    Then I don't see "Plan the release"

  Scenario: Show active tasks
    Given I have active and completed tasks
    When I show active tasks
    Then I see "Send the update" but not "Plan the release"

  Scenario: Show completed tasks
    Given I have active and completed tasks
    When I show completed tasks
    Then I see "Plan the release" but not "Send the update"

  Scenario: Keep Alice's tasks separate from Bob's
    Given Alice and Bob each have their own task
    When Alice signs in
    Then I see "Alice's task" but not "Bob's task"
