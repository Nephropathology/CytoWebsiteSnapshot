# Lighthouse suite for the snapshot (mobile + desktop, all page types)
$pages = [ordered]@{
  'home' = 'http://127.0.0.1:8250/#/';
  'panels' = 'http://127.0.0.1:8250/#/panels';
  'glasses' = 'http://127.0.0.1:8250/#/glasses';
  'science' = 'http://127.0.0.1:8250/#/science';
  'article' = 'http://127.0.0.1:8250/#/science/what-is-red-light-therapy';
  'interview' = 'http://127.0.0.1:8250/#/science/ray-peat-interview';
  'policy' = 'http://127.0.0.1:8250/#/policy/terms-and-conditions';
  'about' = 'http://127.0.0.1:8250/#/about';
  'faq' = 'http://127.0.0.1:8250/#/faq';
}
foreach ($name in $pages.Keys) {
  $u = $pages[$name]
  npx lighthouse $u --only-categories=performance --output=json --output-path="_lighthouse\$name-mobile.json" --chrome-flags="--headless=new" --quiet 2>$null | Out-Null
  npx lighthouse $u --preset=desktop --only-categories=performance --output=json --output-path="_lighthouse\$name-desktop.json" --chrome-flags="--headless=new" --quiet 2>$null | Out-Null
  foreach ($form in @('mobile', 'desktop')) {
    $out = "_lighthouse\$name-$form.json"
    if (Test-Path $out) {
      $j = Get-Content $out -Raw | ConvertFrom-Json
      $score = [math]::Round($j.categories.performance.score * 100)
      Write-Output ("{0,-10} {1,-8} ff={2,-8} score={3,-4} FCP={4,-7} LCP={5,-7} TBT={6}" -f $name, $form, $j.configSettings.formFactor, $score, $j.audits.'first-contentful-paint'.displayValue, $j.audits.'largest-contentful-paint'.displayValue, $j.audits.'total-blocking-time'.displayValue)
    } else { Write-Output "$name $form FAILED" }
  }
}
