# Initial Idea

<!-- Describe your product idea here. -->
# Initial Idea

<!-- Describe your product idea here. -->
I have a self-hosted application already secured by Cloudflare Access at httpbin.jdores.xyz.
I want to have a worker modify the http headers sent to this application with some additions.

HEADER-ADD-CITY which can be gathered from cf.request city
HEADER-ADD-VIRTUAL-IP which can be gathered from decoding the jwt token and doing the API call /accounts/{account_id}/teamnet/devices/ips?device_ids[0]={device_id}`
HEADER-ADD-SERIAL-NUMBER which can be gathered from decoding the jwt token getting the get-identity endpoint and looking for the serial number in the device posture "serial_number" type under the check>value field.

This github repository is a good source about how to get this information: https://github.com/jdores/cf1-access-info/tree/main

And here is an example of the cf.request output:
Geolocation
Property	Value
city	Montijo
continent	EU
country	PT
isEUCountry	1
latitude	38.70675
longitude	-8.97388
postalCode	2870-000
region	Setúbal
regionCode	15
timezone	Europe/Lisbon
Network
Property	Value
asn	13335
asOrganization	Cloudflare London, LLC
colo	LIS
httpProtocol	HTTP/2
requestPriority	weight=16;exclusive=0;group=0;group-weight=0
tlsCipher	AEAD-AES128-GCM-SHA256
tlsClientAuth	
{
  "certPresented": "0",
  "certVerified": "NONE",
  "certRevoked": "0",
  "certIssuerDN": "",
  "certSubjectDN": "",
  "certIssuerDNRFC2253": "",
  "certSubjectDNRFC2253": "",
  "certIssuerDNLegacy": "",
  "certSubjectDNLegacy": "",
  "certSerial": "",
  "certIssuerSerial": "",
  "certSKI": "",
  "certIssuerSKI": "",
  "certFingerprintSHA1": "",
  "certFingerprintSHA256": "",
  "certNotBefore": "",
  "certNotAfter": ""
}
tlsExportedAuthenticator	
{
  "clientHandshake": "58f33619ca22007c89bb9cebd015538d2fb779790676e9a8e9535e011f61d1d7",
  "serverHandshake": "859a21ba31a4a48601c5dbf7127cd1e8bae53f55d7a3586e822522605d867b3d",
  "clientFinished": "ab36b3843e46548690d7316da547985de7583f1500a09ced49fea15c98e205c0",
  "serverFinished": "ff5000404fde688f0297a48c2e89be75f7b594171383e996e98b1ba70d7eaa8b"
}
tlsVersion	TLSv1.3
Bot Management
Property	Value
botManagement	
{
  "score": 99,
  "corporateProxy": false,
  "verifiedBot": false,
  "staticResource": false,
  "ja3Hash": "3f536cd9bea05399f227d5274a0291d5",
  "ja4": "t13d1512h2_8daaf6152771_d5fe2c511efa",
  "ja4Signals": {
    "h2h3_ratio_1h": 0.98641837,
    "reqs_rank_1h": 697,
    "browser_ratio_1h": 0.94705456,
    "ips_quantile_1h": 0.9976582,
    "paths_rank_1h": 563,
    "cache_ratio_1h": 0.34511015,
    "ips_rank_1h": 544,
    "uas_rank_1h": 935,
    "heuristic_ratio_1h": 0.00009145867,
    "reqs_quantile_1h": 0.9969995
  },
  "jsDetection": {
    "passed": false
  },
  "detectionIds": {}
}
Other
Property	Value
clientAcceptEncoding	gzip, deflate, br
clientQuicRtt	0
clientTcpRtt	0
clientTrustScore	99
edgeL4	
{
  "deliveryRate": 0
}
edgeRequestKeepAliveStatus	1
requestHeaderNames	
{}
tlsClientCiphersSha1	t62J38GPEn0CUIMdygJMuIMfHlg=
tlsClientExtensionsSha1	Derf3oIFqxKiuPdK3n2H1YP8iaQ=
tlsClientExtensionsSha1Le	P4+dm3UnPVx1epTo/VUwHCRTL9U=
tlsClientHelloLength	1727
tlsClientRandom	HZhx0dUq1NvteFIXajPRtLuveSVecz1S+DlyRoA2upU=
verifiedBotCategory	

An example of the get-identity endpoint:
{
  "id": "6nSyp6QXsBVJhniZG0UpuZoEAbjoEBL5YeXPxEHjqn0",
  "name": "Joni Sherman",
  "email": "JoniS@4nwddl.onmicrosoft.com",
  "amr": [
    "pwd",
    "mfa"
  ],
  "acrs": [
    "c1"
  ],
  "groups": [
    {
      "id": "d3912f01-47f4-411a-a1e2-f79d71cfa407",
      "name": "MSFT"
    },
    {
      "id": "f281b82a-a7ad-47e9-8ee3-a947c30e0d8c",
      "name": "operations"
    }
  ],
  "idp": {
    "id": "c0092c79-08f3-470d-84b3-ac8d5d353da8",
    "type": "azureAD"
  },
  "geo": {
    "country": "PT"
  },
  "user_uuid": "82412fed-3464-5a88-9d1f-e6bf3e653f9f",
  "account_id": "36ddb61117ace3ebf47bbc1e91502a71",
  "iat": 1773852087,
  "devicePosture": {
    "9e15f67b-1c44-4513-a75b-fae6dff18f01": {
      "id": "9e15f67b-1c44-4513-a75b-fae6dff18f01",
      "schedule": "5m",
      "success": false,
      "timestamp": "2026-03-18T16:41:28.265Z",
      "description": "",
      "type": "os_version",
      "error": "Rule was not checked",
      "check": {},
      "rule_name": "device-check-ios",
      "input": {
        "version": "10.0.0",
        "operator": ">"
      }
    },
    "fff39cf3-48c0-419f-848d-e4db399cafbd": {
      "id": "fff39cf3-48c0-419f-848d-e4db399cafbd",
      "schedule": "5m",
      "success": false,
      "timestamp": "2026-03-18T16:41:28.265Z",
      "description": "",
      "type": "application",
      "error": "Rule was not checked",
      "check": {},
      "rule_name": "app-check-win-crowdstrike",
      "input": {
        "running": true,
        "path": "C:/Program Files/CrowdStrike/CSFalconService.exe"
      }
    },
    "dd24d7f1-fbf4-4f36-bcc3-ed4f2598bd77": {
      "id": "dd24d7f1-fbf4-4f36-bcc3-ed4f2598bd77",
      "schedule": "5m",
      "success": false,
      "timestamp": "2026-03-18T16:41:28.265Z",
      "description": "",
      "type": "os_version",
      "error": "Rule was not checked",
      "check": {},
      "rule_name": "device-check-android",
      "input": {
        "version": "4.4.4",
        "operator": ">"
      }
    },
    "f1c52541-35d2-4a6d-90fc-01c2e1848146": {
      "id": "f1c52541-35d2-4a6d-90fc-01c2e1848146",
      "schedule": "5m",
      "success": false,
      "timestamp": "2026-03-18T16:41:28.265Z",
      "description": "",
      "type": "file",
      "error": "Rule was not checked",
      "check": {},
      "rule_name": "file-check-win",
      "input": {
        "exists": true,
        "path": "C:/Users/jdores/Desktop/posture-check/posture-pass/posture-check.txt"
      }
    },
    "2a99466c-e6ef-447c-a449-13802c646f32": {
      "id": "2a99466c-e6ef-447c-a449-13802c646f32",
      "timestamp": "2026-03-18T16:15:53.143Z",
      "schedule": "5m",
      "description": "",
      "type": "crowdstrike_s2s",
      "check": {
        "os": 40,
        "overall": 12,
        "sensor_config": 2,
        "version": "4.0.7",
        "state": "online",
        "last_seen": "2026-03-18T16:15:25Z"
      },
      "success": true,
      "rule_name": "Crowdstrike OS signal score",
      "input": {
        "connection_id": "b97544b7-79ec-4c71-8558-f78106355703",
        "os": "1",
        "operator": ">"
      }
    },
    "4a099bb2-b8cd-478e-b219-83f2a68b83a9": {
      "id": "4a099bb2-b8cd-478e-b219-83f2a68b83a9",
      "timestamp": "2026-03-18T16:15:53.143Z",
      "schedule": "5m",
      "description": "",
      "type": "crowdstrike_s2s",
      "check": {
        "os": 40,
        "overall": 12,
        "sensor_config": 2,
        "version": "4.0.7",
        "state": "online",
        "last_seen": "2026-03-18T16:15:25Z"
      },
      "success": false,
      "rule_name": "Crowdstrike Sensor signal score",
      "input": {
        "connection_id": "b97544b7-79ec-4c71-8558-f78106355703",
        "sensor_config": "99",
        "operator": ">"
      }
    },
    "4c3c12d6-9c9b-40ec-9781-4cbdac7293ed": {
      "id": "4c3c12d6-9c9b-40ec-9781-4cbdac7293ed",
      "timestamp": "2026-03-18T16:15:53.143Z",
      "schedule": "5m",
      "description": "",
      "type": "crowdstrike_s2s",
      "check": {
        "os": 40,
        "overall": 12,
        "sensor_config": 2,
        "version": "4.0.7",
        "state": "online",
        "last_seen": "2026-03-18T16:15:25Z"
      },
      "success": true,
      "rule_name": "Crowdstrike ZTA version",
      "input": {
        "connection_id": "b97544b7-79ec-4c71-8558-f78106355703",
        "version": "2.1.0",
        "versionOperator": ">",
        "operator": ">"
      }
    },
    "a70a7d17-855e-463b-a519-95bd92633537": {
      "id": "a70a7d17-855e-463b-a519-95bd92633537",
      "timestamp": "2026-03-18T16:15:53.143Z",
      "schedule": "5m",
      "description": "",
      "type": "crowdstrike_s2s",
      "check": {
        "os": 40,
        "overall": 12,
        "sensor_config": 2,
        "version": "4.0.7",
        "state": "online",
        "last_seen": "2026-03-18T16:15:25Z"
      },
      "success": true,
      "rule_name": "CrowdStrike Overall ZTA score",
      "input": {
        "connection_id": "b97544b7-79ec-4c71-8558-f78106355703",
        "overall": "1",
        "operator": ">"
      }
    },
    "279c7940-10f7-46d2-ac5f-cb38d7842fa5": {
      "id": "279c7940-10f7-46d2-ac5f-cb38d7842fa5",
      "timestamp": "2026-03-18T16:40:53.745Z",
      "schedule": "5m",
      "description": "",
      "type": "custom_s2s",
      "check": {
        "s2s_id": "serial number: Z5LPW62W1X /hostname: macvm01 /user: JoniS@4nwddl.onmicrosoft.com",
        "score": 0
      },
      "success": false,
      "rule_name": "custom-device-posture",
      "input": {
        "connection_id": "2f2d7268-6732-4814-a93f-ac49a04f0787",
        "score": "80",
        "operator": ">"
      }
    },
    "00ff8ba3-5dd9-49ba-87b8-f839be9243df": {
      "id": "00ff8ba3-5dd9-49ba-87b8-f839be9243df",
      "timestamp": "2026-03-18T16:34:09.221Z",
      "schedule": "5m",
      "description": "",
      "type": "intune",
      "check": {
        "compliance_status": "compliant"
      },
      "success": true,
      "rule_name": "intune-compliant-w",
      "input": {
        "connection_id": "3de357f9-a593-489b-b6e8-afc888d4e8be",
        "compliance_status": "compliant"
      }
    },
    "9494e6ae-129a-47d2-af22-875515668636": {
      "id": "9494e6ae-129a-47d2-af22-875515668636",
      "timestamp": "2026-03-18T16:34:09.221Z",
      "schedule": "5m",
      "description": "",
      "type": "intune",
      "check": {
        "compliance_status": "compliant"
      },
      "success": true,
      "rule_name": "intune-compliant-m",
      "input": {
        "connection_id": "3de357f9-a593-489b-b6e8-afc888d4e8be",
        "compliance_status": "compliant"
      }
    },
    "6a581883-e9e5-4ddd-b142-683457629d6b": {
      "id": "6a581883-e9e5-4ddd-b142-683457629d6b",
      "timestamp": "2026-03-18T16:40:56.203Z",
      "schedule": "5m",
      "description": "",
      "type": "file",
      "check": {
        "exists": true,
        "sha256": null,
        "thumbprint": null,
        "path": "/Users/jdores-macvm/Desktop/posture-check/posture-pass/posture-check.txt"
      },
      "success": true,
      "rule_name": "file-check-mac",
      "input": {
        "exists": true,
        "path": "/Users/jdores-macvm/Desktop/posture-check/posture-pass/posture-check.txt"
      }
    },
    "e76f3f15-714f-414f-846f-b75365e03c39": {
      "id": "e76f3f15-714f-414f-846f-b75365e03c39",
      "timestamp": "2026-03-18T16:36:39.182Z",
      "schedule": "5m",
      "description": "",
      "type": "application",
      "check": {
        "running": false,
        "thumbprint": "b7447a2dae7b0c3016274acbb55f7aa8a7349acf",
        "path": "/Applications/Falcon.app/Contents/MacOS/Falcon",
        "sha256": "a326f410efa0c0ce5dd756d886356a7057201e885881ceb28b1d11b97a869068"
      },
      "success": false,
      "rule_name": "app-check-mac-crowdstrike",
      "input": {
        "running": true,
        "path": "/Applications/Falcon.app/Contents/MacOS/Falcon"
      }
    },
    "1d5afb48-4aee-4dcf-92db-a19f86f1bf0c": {
      "id": "1d5afb48-4aee-4dcf-92db-a19f86f1bf0c",
      "timestamp": "2026-03-18T16:36:39.141Z",
      "schedule": "5m",
      "description": "",
      "type": "serial_number",
      "check": {
        "value": "Z5LPW62W1X"
      },
      "success": true,
      "rule_name": "serial-numbers-allowed",
      "input": {
        "id": "1d5afb48-4aee-4dcf-92db-a19f86f1bf0c",
        "accountID": "36ddb61117ace3ebf47bbc1e91502a71"
      }
    },
    "01ba8247-4600-4884-b8b4-266fbcf5f9a6": {
      "type": "gateway",
      "rule_name": "Gateway",
      "success": true
    },
    "d6dec2a6-4390-4f55-bb54-601ae57ea96d": {
      "type": "warp",
      "rule_name": "Warp",
      "success": true
    }
  },
  "ip": "2a09:bac6:d8fc:3032::4cd:1b",
  "auth_status": "NONE",
  "common_name": "",
  "is_warp": true,
  "is_gateway": true,
  "gateway_account_id": "36ddb61117ace3ebf47bbc1e91502a71",
  "device_id": "a8fcdfd4-cad2-11f0-bcff-2ad2bb6114c2",
  "version": 0,
  "device_sessions": {
    "8d574fb3-9317-11ef-b4f5-761ce977233a": {
      "last_authenticated": 1739460244,
      "warp_as_idp": {
        "iat": 1739460244,
        "expires": 1739489044
      }
    },
    "cdae5b27-ddd8-11ed-83a5-eab9ae683c71": {
      "last_authenticated": 1773049401,
      "warp_as_idp": {
        "iat": 1773049401,
        "expires": 1773135801
      }
    },
    "162e423b-dd9e-11ef-92fd-fed9d3e030b4": {
      "last_authenticated": 1738085653,
      "warp_as_idp": {
        "iat": 1738085653,
        "expires": 1738114453
      }
    },
    "8bb706d5-de47-11ef-8d47-4adb25d79c1f": {
      "last_authenticated": 1738158435,
      "warp_as_idp": {
        "iat": 1738158435,
        "expires": 1738187235
      }
    },
    "c6ec62e9-de49-11ef-a379-32c8d5020b2a": {
      "last_authenticated": 1740386247,
      "warp_as_idp": {
        "iat": 1740386247,
        "expires": 1740415047
      }
    },
    "a8fcdfd4-cad2-11f0-bcff-2ad2bb6114c2": {
      "last_authenticated": 1774352534,
      "warp_as_idp": {
        "iat": 1774352534,
        "expires": 1774438934
      }
    }
  }
}

If the worker cannot fetch the information for any of the headers, it should not add them to the request.

I will add CF_API_TOKEN, USER_EMAIL and ACCOUNT_KEY as wrangler secrets.
The CF_ACCOUNT_ID can be added to wrangler.toml as a variable.