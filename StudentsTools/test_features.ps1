$ErrorActionPreference = "Stop"
$BaseUrl = "http://localhost:5000/api"

function Invoke-Api {
    param($Method, $Endpoint, $Body, $Token)
    $headers = @{}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    
    $params = @{
        Uri = "$BaseUrl$Endpoint"
        Method = $Method
        Headers = $headers
        ErrorAction = "SilentlyContinue"
    }
    
    if ($Body) {
        $params.Body = ($Body | ConvertTo-Json -Depth 10)
        $params.ContentType = "application/json"
    }

    try {
        $response = Invoke-RestMethod @params
        return @{ Success = $true; Data = $response }
    } catch {
        if ($null -ne $_.Exception.Response) {
            $stream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($stream)
            $errBody = $reader.ReadToEnd()
            return @{ Success = $false; Error = $errBody; StatusCode = $_.Exception.Response.StatusCode }
        } else {
            return @{ Success = $false; Error = $_.Exception.Message; StatusCode = 0 }
        }
    }
}

Write-Host "--- Starting E2E Tests ---"

# 1. Register Users
Write-Host "Registering users..."
$userNum = Get-Random
$adminEmail = "admin$userNum@test.com"
$studentEmail = "student$userNum@test.com"
$adminNatId = "A$(Get-Random -Minimum 10000000 -Maximum 99999999)"
$studentNatId = "S$(Get-Random -Minimum 10000000 -Maximum 99999999)"

$regAdmin = Invoke-Api -Method POST -Endpoint "/auth/register" -Body @{
    UniversityId = 1
    FirstName = "Test"
    LastName = "Admin"
    Email = $adminEmail
    Password = "Password123!"
    NationalId = $adminNatId
}

$regStudent = Invoke-Api -Method POST -Endpoint "/auth/register" -Body @{
    UniversityId = 1
    FirstName = "Test"
    LastName = "Student"
    Email = $studentEmail
    Password = "Password123!"
    NationalId = $studentNatId
}

if (-not $regAdmin.Success -or -not $regStudent.Success) {
    Write-Host "Registration failed!"
    Write-Host ($regAdmin | ConvertTo-Json -Depth 5)
    Write-Host ($regStudent | ConvertTo-Json -Depth 5)
    exit
}

Write-Host "Users registered."

# Convert admin role directly in DB
Write-Host "Promoting admin in DB..."
sqlcmd -S "(localdb)\mssqllocaldb" -d "Students_Tools" -Q "UPDATE users SET role = 'administrator', points_balance = 1000 WHERE email = '$adminEmail'; UPDATE users SET points_balance = 1000 WHERE email = '$studentEmail';"

# Login to get tokens
$adminLogin = Invoke-Api -Method POST -Endpoint "/auth/login" -Body @{ Email = $adminEmail; Password = "Password123!" }
$adminToken = $adminLogin.Data.token
$adminId = $adminLogin.Data.userId

$studentLogin = Invoke-Api -Method POST -Endpoint "/auth/login" -Body @{ Email = $studentEmail; Password = "Password123!" }
$studentToken = $studentLogin.Data.token
$studentId = $studentLogin.Data.userId

Write-Host "Users logged in."

# 2. Test tool creation
Write-Host "Testing tool creation..."
$toolRes = Invoke-Api -Method POST -Endpoint "/tools" -Token $studentToken -Body @{
    Title = "Test Tool"
    Description = "Condition: New"
    ItemCondition = "new"
    CategoryId = 1
    PointValue = 100
    CashPrice = $null
    LocationText = "Test Campus"
    AvailabilityStatus = "available"
}

if ($toolRes.Success) {
    $toolId = $toolRes.Data.toolId
    Write-Host "Tool created! ID: $toolId"
} else {
    Write-Host "Tool creation failed: $($toolRes.Error)"
}

# 3. Admin approve tool
Write-Host "Admin approving tool..."
$approveRes = Invoke-Api -Method PUT -Endpoint "/tools/$toolId/approve" -Token $adminToken
if ($approveRes.Success) {
    Write-Host "Tool approved!"
} else {
    Write-Host "Tool approval failed: $($approveRes.Error)"
}

# 4. Create Swap Request
Write-Host "Creating swap request (Admin requesting Student's tool)..."
$swapRes = Invoke-Api -Method POST -Endpoint "/swap-requests" -Token $adminToken -Body @{
    ToolId = $toolId
    OfferedPoints = 100
    OfferedCash = 0
    RequestMessage = "I want this."
}

if ($swapRes.Success) {
    $requestId = $swapRes.Data.requestId
    Write-Host "Swap requested! ID: $requestId"
} else {
    Write-Host "Swap request failed:"
    Write-Host ($swapRes | ConvertTo-Json -Depth 5)
}

# 5. Student accepts swap
Write-Host "Student accepting swap..."
$acceptRes = Invoke-Api -Method PUT -Endpoint "/swap-requests/$requestId/respond" -Token $studentToken -Body @{
    Action = "accept"
}
if ($acceptRes.Success) {
    Write-Host "Swap accepted!"
} else {
    Write-Host "Swap accept failed: $($acceptRes.Error)"
}

# 6. Admin disputes swap
Write-Host "Admin disputing swap..."
$disputeRes = Invoke-Api -Method POST -Endpoint "/disputes" -Token $adminToken -Body @{
    RequestId = $requestId
    Reason = "Item was broken."
}
if ($disputeRes.Success) {
    Write-Host "Dispute reported!"
} else {
    Write-Host "Dispute report failed:"
    Write-Host ($disputeRes | ConvertTo-Json -Depth 5)
}

# 7. Get pending disputes
Write-Host "Admin fetching disputes..."
$getDisputes = Invoke-Api -Method GET -Endpoint "/disputes/admin" -Token $adminToken
if ($getDisputes.Success) {
    $disputesCount = $getDisputes.Data.Count
    Write-Host "Found $disputesCount pending dispute(s)."
    if ($disputesCount -gt 0) {
        $disputeId = $getDisputes.Data[0].disputeId
    } else {
        $disputeId = 0
    }
} else {
    Write-Host "Get disputes failed:"
    Write-Host ($getDisputes | ConvertTo-Json -Depth 5)
    $disputeId = 0
}

# 8. Admin resolves dispute
Write-Host "Admin resolving dispute in favor of requester..."
$resolveRes = Invoke-Api -Method PUT -Endpoint "/disputes/$disputeId/resolve" -Token $adminToken -Body @{
    Resolution = "resolved_requester"
}
if ($resolveRes.Success) {
    Write-Host "Dispute resolved! Points refunded."
} else {
    Write-Host "Dispute resolve failed:"
    Write-Host ($resolveRes | ConvertTo-Json -Depth 5)
}

Write-Host "--- E2E Tests Finished ---"
