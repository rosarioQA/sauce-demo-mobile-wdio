Feature: Product catalog
  As a shopper
  I want to open a product from the catalog
  So that I can check its details before buying it

  @local
  Scenario: Opening the first product shows its details
    Given the catalog is displayed
    When I open the first product
    Then the product details screen is displayed
    And the product details show the name seen in the catalog