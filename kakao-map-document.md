# Kakao Maps API - Place Search by Keyword

## Basic Information

| Method | URL | Authorization |
|--------|-----|---------------|
| GET | `https://dapi.kakao.com/v2/local/search/keyword.${FORMAT}` | REST API key |

| Permission | Prerequisite | Kakao Login | User Consent |
|------------|--------------|-------------|--------------|
| - | - | - | - |

## Overview

This API provides the search results for places that match the search query in the specified sorting order. You can request the desired result with extended features such as current position coordinates, radius limit, sort options, paging, and more.

Add your REST API key to the request header, and send a GET request. You can optionally add the parameters to set the result format to your request along with the search query.

The response supports both XML and JSON formats. If the request is successful, it returns place information such as name, address, coordinates, category, and a URL redirecting to the detail page of the place on the Kakao Map.

## Request

### Header

| Name | Description | Required |
|------|-------------|----------|
| Authorization | `Authorization: KakaoAK ${REST_API_KEY}`<br/>REST API key as a type of user authentication. | O |

### Path Variable

| Name | Type | Description | Required |
|------|------|-------------|----------|
| FORMAT | String | The data type of the response.<br/>Either json or xml.(Default: json) | X |

### Query Parameters

| Name | Type | Description | Required |
|------|------|-------------|----------|
| query | String | Search query you want to search. | O |
| category_group_code | String | Category group code of the places to search for.<br/>Major places are classified as a category group.<br/>Used when you want to filter the results by category. | X |
| x | String | X coordinate (longitude) of the center.<br/>Used to search places around a specific area along with radius. | X |
| y | String | Y coordinate (latitude) of the center.<br/>Used to search places around a specific area along with radius. | X |
| radius | Integer | The distance from the center coordinates to an axis of rotation in meters.<br/>Used to search places around a specific area along with x and y (center coordinates).<br/>A value between 0 and 20000. | X |
| rect | String | Coordinates of a rectangle that is used to limit search area, such as when searching places within the map screen.<br/>In the coordinates of left X, left Y, right X, and right Y format. | X |
| page | Integer | Result page number.<br/>A value between 1 and 45.<br/>(Default: 1) | X |
| size | Integer | Number of documents to be displayed on a single page.<br/>A value between 1 and 15.<br/>(Default: 15) | X |
| sort | String | Sorting method of the document results.<br/>accuracy or distance (Default: accuracy).<br/>In the case of distance, x and y values are required as a reference coordinates. | X |

### Category Group Codes

| Name | Description |
|------|-------------|
| MT1 | Supermarket |
| CS2 | Convenience store |
| PS3 | Daycare center, kindergarten |
| SC4 | School |
| AC5 | Hagwon such as cram school, private learning institute |
| PK6 | Parking lot |
| OL7 | Gas station, LPG station |
| SW8 | Subway station |
| BK9 | Bank |
| CT1 | Cultural facility |
| AG2 | Real estate agency |
| PO3 | Public institutions |
| AT4 | Attractions |
| AD5 | Accommodation |
| FD6 | Restaurant |
| CE7 | Cafe |
| HP8 | Hospital |
| PM9 | Pharmacy |

## Response

### Header

| Name | Description | Required |
|------|-------------|----------|
| content-type | The data type of the response.<br/>`content-type: application/json;charset=UTF-8`<br/>or `content-type: text/xml;charset=UTF-8` | O |

### Body

| Name | Type | Description |
|------|------|-------------|
| meta | Meta | Search results such as the number of documents found. |
| documents | Document[] | Detailed search results, including each document. |

### Meta

| Name | Type | Description |
|------|------|-------------|
| total_count | Integer | Number of documents found by search query. |
| pageable_count | Integer | Number of documents to be displayed out of all documents (total_count).<br/>(Maximum: 45) |
| is_end | Boolean | Whether the current page is the last page.<br/>If false, you can request the next page by incrementing the value of page. |
| same_name | RegionInfo | Location and keyword analyzed out of the search query. |

### RegionInfo

| Name | Type | Description |
|------|------|-------------|
| region | String[] | List of places found according to the region in a search query.<br/>Example: List of places in 'Jungang-ro' (region name) out of 'Jungang-ro Restaurants' |
| keyword | String | Keyword excluding region information in the search query.<br/>Example: 'Restaurant' in'Jungang-ro Restaurant' |
| selected_region | String | The region information used to search for places in the list of found places. |

### Document

| Name | Type | Description |
|------|------|-------------|
| id | String | Place ID. |
| place_name | String | Place name, company name. |
| category_name | String | Category name. |
| category_group_code | String | Code of the requested category group. |
| category_group_name | String | Name of category groups that are grouped for only major categories. |
| phone | String | Phone number. |
| address_name | String | Full land-lot number address. |
| road_address_name | String | Full road name address. |
| x | String | X coordinate (longitude). |
| y | String | Y coordinate (latitude). |
| place_url | String | URL of the detailed page on the place. |
| distance | String | Distance to the coordinates of the center in meters.<br/>Only returned if x and y are specified. |

## Sample

### Request
Search for Kakao Friends store within a radius of 20 KM from Samsung-dong, Gangnam-gu in Seoul

```bash
curl -v -G GET "https://dapi.kakao.com/v2/local/search/keyword.json" \
-H "Authorization: KakaoAK ${REST_API_KEY}" \
--data-urlencode "query=카카오프렌즈" \
--data-urlencode "x=127.06283102249932" \
--data-urlencode "y=37.514322572335935" \
--data-urlencode "radius=20000"
```

### Response

```http
HTTP/2 200
content-type: application/json;charset=UTF-8
```

```json
{
  "meta": {
    "same_name": {
      "region": [],
      "keyword": "카카오프렌즈",
      "selected_region": ""
    },
    "pageable_count": 14,
    "total_count": 14,
    "is_end": true
  },
  "documents": [
    {
      "place_name": "카카오프렌즈 코엑스점",
      "distance": "418",
      "place_url": "http://place.map.kakao.com/26338954",
      "category_name": "가정,생활 > 문구,사무용품 > 디자인문구 > 카카오프렌즈",
      "address_name": "서울 강남구 삼성동 159",
      "road_address_name": "서울 강남구 영동대로 513",
      "id": "26338954",
      "phone": "02-6002-1880",
      "category_group_code": "",
      "category_group_name": "",
      "x": "127.05902969025047",
      "y": "37.51207412593136"
    }
  ]
}
```
