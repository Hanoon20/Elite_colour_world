# Admin app setup (free)

Database connect pannum varaikkum admin app "demo mode" la odum: save panradhu andha phone la mattum irukkum.

## 1. Supabase project

1. supabase.com la free account, New project. Region: Mumbai illa Singapore.
2. SQL Editor la `supabase/schema.sql` full ah paste panni Run.
3. Authentication > Users > Add user: admin email, strong password, "Auto Confirm User" on.
4. SQL Editor la idhai (unga email pottu) Run:

       insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';

5. Authentication settings la "Allow new users to sign up" off pannunga.

## 2. Netlify la rendu values

Project URL um **publishable key** um Supabase "Connect" button illa Settings > API Keys la irukku.

Netlify project > Environment variables:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` |

Apram oru thadava redeploy pannunga (Deploys > Trigger deploy).

`secret` / `service_role` key-a engeyum podaadheenga. Yaarukkum anupaadheenga.

## 3. Phone la install

- Android (Chrome): `your-site.netlify.app/admin` open panni "Install app".
- iPhone (Safari): adhe address, Share > Add to Home Screen.

## Eppadi velai seiyudhu

- Home screen-la "Online shop (e-commerce)" switch irukku. ON: products, search, inquiry list ellam. OFF: business landing page mattum. Products azhiyaadhu.
- Database connect pannaama (demo mode) switch maathina andha phone la mattum thaan maarum. Ellaarukkum maaranumna database connect pannunga, illaina `src/data/site.json` la `"ecommerce": false` pottu push pannunga.
- Save pannina udane website la theriyum (page-a refresh pannunga). Deploy thevai illa.
- Mudhal real product save pannina udane sample products ellam maraiyum.
- Demo mode la pottadhu database ku thaanaa pogaadhu. Connect pannina apram products podunga.
- Google search ku pudhu product pages sariya theriya, appo appo (vaaram oru thadava) redeploy pannunga.
- Hero la real photos podanum na: Settings > Background photos. Agalamana photos nalladhu.
- Brand logo: brand illa distributor kudutha official file mattum. "We collaborate" tick: confirm aana brands ku mattum.
- Reviews: Google la irukkira unmaiyana reviews-a appadiye copy pannunga.

## Free plan limits

Supabase free project 1 vaaram use illaama irundha pause aagum (dashboard la resume pannalam).
Pause aana neram website kadaisi deploy la save aana content-a kaattum, admin app velai seiyaadhu.
Files 1 GB, database 500 MB. Automatic backup illa.
Delete panna product oda photos storage la appadiye irukkum; Storage > media la neengale eduthudalam.
