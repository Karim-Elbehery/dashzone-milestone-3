/*
    Team 117 - Milestone 3 helper SQL.

    Run this AFTER the given Milestone 2 database script (MS3_Database_Solution.sql)
    and seed_data.sql. It only adds read-only helpers the website needs and the
    given helpers do not provide. It never changes the Milestone 2 business logic.
    Every object uses CREATE OR ALTER, so running this file again is safe.
*/

USE LocalDeliveryMarketplace_Team_00;
GO

--> Customer component (3.5 + 3.6) BY Eyad Zein Elabdein

--> h_ProductCategories
--> The product categories a customer can browse by (3.6a). Nearby_Businesses_By_Category
--> needs a category, and no given helper lists them, so the customer picks one from this list
--> instead of typing it. Only categories that have at least one available product in an
--> Active business are listed, so every choice can return results.
CREATE OR ALTER VIEW h_ProductCategories
AS
SELECT p.category,
       COUNT(DISTINCT p.business_id) AS number_of_businesses,
       COUNT(*) AS number_of_products
FROM Product p
INNER JOIN Business b ON b.business_id = p.business_id
WHERE p.is_available = 1
  AND b.status = 'Active'
GROUP BY p.category;
GO

--> h_MyFavoriteBusinesses
--> The businesses a customer added to their favorites (3.6b). My_Favorites only returns
--> favorite products, so without this the website cannot show which businesses are
--> favorites or say whether Toggle_Favorite added or removed a business.
CREATE OR ALTER FUNCTION h_MyFavoriteBusinesses (@customer_id INT)
RETURNS TABLE
AS
RETURN
(
    SELECT b.business_id,
           b.name AS business_name,
           z.zone_name,
           b.status,
           CASE WHEN b.status = 'Active' THEN 1 ELSE 0 END AS is_orderable
    FROM Favorite_Business fb
    INNER JOIN Business b ON b.business_id = fb.business_id
    INNER JOIN Zone z ON z.zone_id = b.zone_id
    WHERE fb.customer_id = @customer_id
);
GO
