import { useState, useMemo, useRef, useEffect, useGrokTheme, ChangeEvent, KeyboardEvent, PointerEvent, CSSProperties, ReactNode } from "grok/canvas";

// ===== AssetsView (unchanged source, wrapped in its own scope) =====
const AssetsView = (() => {

type Period = "24h" | "7d" | "1m" | "3m";
interface News { src: string; when: string; title: string; url: string | null; }
interface Rep { tag: string; title: string; desc: string; by: string; }
interface Post { a: string; role: string | null; date: string; topic: string; text: string; }
interface Key { note: string; lvl: string; sw: string; swNote: string; fee: string | null; feeUnit: string | null; feeNote: string | null; held: string | null; heldOf: string | null; heldNote: string | null; }
interface Asset {
  s: string; t: string; n: string; cat: string; logo: string | null; price: string;
  d1: number | null; d7: number | null; d30: number | null; y1: number | null; vol: string;
  chg: string; chgLbl: string; start: string; since: string; ranges: string[];
  aboutH: string | null; aboutSub: string | null; about: string | null; issuer: string | null; web: string | null; webUrl: string | null;
  key: Key; newsIntro: string; news: News[]; newsEmpty: string | null;
  repIntro: string; reps: Rep[]; repFoot: string | null; discIntro: string; discEmpty: string[] | null; posts: Post[];
}

const ASSETS: Asset[] = [{"s":"WBTC","t":"BTC","n":"Wrapped Bitcoin","cat":"Crypto","logo":"data:image/webp;base64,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","price":"$45,112.62","d1":-2.95,"d7":-4.13,"d30":-23.73,"y1":-48.95,"vol":"68.73%","chg":"▼ -23.73% -$14,033.57","chgLbl":"past month","start":"$59,146.19","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Wrapped Bitcoin","aboutSub":"The basics in plain words.","about":"Bitcoin itself cannot live on Solana, so this token stands in for it. Each Wrapped Bitcoin on Ethereum is backed one to one by real Bitcoin that the custodian BitGo and its partners keep in storage. The Wormhole Portal bridge then locks that Ethereum token and issues a matching copy on Solana. The price follows Bitcoin. You rely on two parties: the custodian who holds the Bitcoin and the bridge that holds the Ethereum token.","issuer":"Wormhole Portal bridge (Bitcoin held by BitGo and partners)","web":"portalbridge.com","webUrl":"https://portalbridge.com","key":{"note":"Went down by $1,371.31 in 24 hours.","lvl":"High","sw":"69% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"14.01%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $140.08 a year.","held":"36","heldOf":"of 56","heldNote":"One of the most held assets."},"newsIntro":"Here you find the latest news mentioning Wrapped Bitcoin. The link opens the full story.","news":[{"src":"Yahoo Finance","when":"Today","title":"Strategy extends Bitcoin buying streak to eight weeks with 1,500-coin purchase","url":"https://finance.yahoo.com/markets/crypto/articles/strategy-extends-bitcoin-buying-streak-145203704.html?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Bitcoin On Track For First Ever Back-To-Back Annual Loss","url":"https://www.cryptoprowl.com/releases/bitcoin-on-track-for-first-ever-back-to-back-annual-loss-8464?.tsrc=rss"},{"src":"CoinDesk","when":"Today","title":"Bitcoin developers propose new ways to protect BTC without retiring existing security","url":"https://www.coindesk.com/tech/2026/12/21/bitcoin-developers-propose-new-ways-to-protect-btc-without-retiring-existing-security"},{"src":"Decrypt","when":"Today","title":"Morning Minute: Are Satoshi’s Bitcoin Preparing to Move?","url":"https://decrypt.co/385562/morning-minute-are-satoshis-bitcoin-preparing-to-move"},{"src":"Decrypt","when":"Today","title":"'An Orange Dot for Christmas': Strategy Triples Weekly Bitcoin Buy With $68.3M Purchase","url":"https://decrypt.co/385569/an-orange-dot-for-christmas-strategy-triples-weekly-bitcoin-buy-with-68-3m-purchase"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Wrapped Bitcoin yet.","discIntro":"Everything investors say about Wrapped Bitcoin, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"XAUT0","t":"XAUT","n":"Tether Gold","cat":"Commodities","logo":"data:image/webp;base64,UklGRkIEAABXRUJQVlA4IDYEAACwFQCdASpQAFAAPmUokUWkIqGXqq+sQAZEtgBYkvD/buYI0Z4/zga2/iN0eRR6cfAM4fzAP1l6SvmA86r00+cZ1G/oAdLPgJdnXGdW5yyNKU0Ju9lLgDHuxOPNXSWdOmOXF09DDUWBTKZTcVnmVqTaTOG4LTDmKBW72WYW+FGo9FVUG8AjExKU+CsHoOKcRSxCxKKOtn7WsL6LHvmQsTc+5/ahG99oupGg67zCm90tvyNRgEagAAD+/IwtrkSqQ0yNDvIH8M9+bo5rXbkyooEA8Z5Bq0DzuexJ/O/zlCKsQ2zGx/SInZdV0/S+g/f+AUh4Kum/tDtUrO2ZIMqpQTjw7QXehLNBYeZN6cV6HnVUa59/hkt/fI/JjxFgtRx/OnRG+/DEBFVY6VY48lISj40uySsEGoPTpcHDTfhnK2dsVee7Gl+lHZ08S9yAFb5ufm9zC/ur+qpb6GMca/28kVwtBJcd5cJeBP4XV9V8rBFYDd8J7Lz9n1D/ZBYpWdkPfQb4gR+JWGv+9TLNQDPyLM8qjDYIK9k8CCJK3kUzXdiX/NC6q3z8S08uZMDsQMZQ/PTX93kwL3CQUTjG/GGU9Ryas7gLK0U0ivrNU3OwdTtjqXlxKzqnweRmRXAC947aGJHw3h68mmmIdBpyuM/TcQjUDqdjD9ZoUGod3olxml4BDoAkBYjt0WmMgEw/tnN+ycNbd1lQS30tlgFZY6YWdJPrtus/9++zp+khMfBn52aU8ReoyM2M2LYK+ddzDYSVWK2QfSS20cvzNB9FQjOJ+OqBbX9YMcxeaIDgvJiEmlpnZqS5h3HKcJDqCFaRGSXfaTVc4D2Fon/Jzvx9IqIe8Sg9YFhVB+DMDX989swEXrfbQz8LVrlKpMdeBKat5jjDzu6FqxW3Gfpey4UmOcQbWJgCajCnbdMx7FDcTk/YMm/b+gTzs8F7GSQSGCXLKXKVqlgHgj8xO2YMKh643UezaywCmmv8TxbQxQ6mj7Q5tJ/9t+4pmTPRWanzG3fuqjpesRGXurc8zj9QwDEBGGVnzpudsfU1roY3fOHxyhHJOaAwqn61hhVvN5frTBh7cX3ZcS7AKnhnGqZQfa7V+Qj3nyphvCWHhVl9bEFeM9y8yZVMsI+rl+hc4VscueW1H3rqwnhMavrpKufQYr3Vs1I+mp1tRy1s5FS7DB2DnJqolMufEplz7BflzyvF4kIu9UJJX/VD1JgeJH4Qx8vP0bE9XYVN1/vo6/njSSupe+SeN3p7Ss444G9yjpZbS6bmXHLe+ZfbVTBr3xEY8/Bm7mLtRNA1A7atpMWMYkURhRGkqecBPC39N1ixZ50ETl9Ml1PXhnHVmGT/Ywh1z/GZF5xFolNgTvXEgcA+4b2lAwWP3Y1w38futanuoGK+49aWDi1jDKkrXIpKBE+rZ+V5DeRvRdqHNXO6AAAA","price":"$3,640.82","d1":-0.16,"d7":-1.17,"d30":2.97,"y1":null,"vol":"18.14%","chg":"▲ +2.88% +$101.86","chgLbl":"past month","start":"$3,535.65","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About Tether Gold (XAUt0)","aboutSub":"The basics in plain words.","about":"Tether Gold stands for physical gold: each full token is one troy ounce of gold in a vault in Switzerland, held by Tether's gold company. XAUt0 is the version that can travel to other networks. Everdawn Labs locks the original token on Ethereum and issues a matching XAUt0 on Solana using the LayerZero network. The price follows the gold price. You do not hold the gold yourself: exchanging tokens for bars is only possible through Tether, with identity checks and large minimum amounts.","issuer":"Everdawn Labs (XAUt0), gold token issued by Tether","web":"gold.tether.to","webUrl":"https://gold.tether.to","key":{"note":"Went down by $9.20 in 24 hours. Prices do not reach back a full year yet.","lvl":"Low","sw":"18% / year","swNote":"Volatility. Moves calmly, like gold.","fee":"30.02%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $300.19 a year.","held":"22","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Tether Gold (XAUt0). The link opens the full story.","news":[],"newsEmpty":"No recent news mentions Tether Gold (XAUt0).","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Tether Gold (XAUt0) yet.","discIntro":"Everything investors say about Tether Gold (XAUt0), in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"WETH","t":"wETH","n":"ETH","cat":"Crypto","logo":"data:image/webp;base64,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","price":"$1,501.18","d1":-3.29,"d7":2.79,"d30":-7.37,"y1":-49.59,"vol":"59.96%","chg":"▼ -7.37% -$119.52","chgLbl":"past month","start":"$1,620.71","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About ETH","aboutSub":"The basics in plain words.","about":"Ether is the native coin of Ethereum, the second-largest blockchain after Bitcoin. Ether itself cannot live on Solana, so the Wormhole Portal bridge locks Ether on Ethereum and issues a matching wrapped Ether on Solana. The price follows Ether. You rely on the bridge holding the locked Ether safely.","issuer":"Wormhole Portal bridge (Ether from Ethereum)","web":"portalbridge.com","webUrl":"https://portalbridge.com","key":{"note":"Went down by $51.00 in 24 hours.","lvl":"High","sw":"60% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"24.94%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $249.44 a year.","held":"12","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning ETH. The link opens the full story.","news":[{"src":"Yahoo Finance","when":"Today","title":"Bitmine Hits ‘Alchemy Of 5%’ Goal: Tom Lee Claims BMNR Plays ‘An Important Leadership Role’ In Ethereum","url":"https://stocktwits.com/news-articles/markets/equity/bitmine-hits-alchemy-of-5-goal-tom-lee-claims-bmnr-plays-an-important-leadership-role-in-ethereum/cNdQfr9RaEP?.tsrc=rss"},{"src":"CryptoPotato","when":"Today","title":"BitMine Reaches 5% of Ethereum Supply With Smallest Weekly Buy of 2026","url":"https://cryptopotato.com/bitmine-reaches-5-of-ethereum-supply-with-smallest-weekly-buy-of-2026/"},{"src":"The Block","when":"Today","title":"Tom Lee’s Bitmine reaches 5% of Ethereum supply goal after 17 months of relentless buying","url":"https://www.theblock.co/news/markets/2026-12-21-tom-lees-bitmine-reaches-5-of-ethereum-supply-goal-after-17-months-of-relentless-buying-456310"},{"src":"Yahoo Finance","when":"Today","title":"Bitmine Hits Goal Of Owning 5% Of Ethereum’s Circulating Supply","url":"https://www.cryptoprowl.com/releases/bitmine-hits-goal-of-owning-5-of-ethereums-circulating-supply-8466?.tsrc=rss"},{"src":"Decrypt","when":"Today","title":"Tom Lee's Bitmine Hits 5% of Ethereum Supply With Latest ETH Purchase","url":"https://decrypt.co/385574/tom-lees-bitmine-hits-5-of-ethereum-supply-with-latest-eth-purchase"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for ETH yet.","discIntro":"Everything investors say about ETH, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"MU","t":"MU","n":"Micron Technology","cat":"Stocks","logo":"data:image/webp;base64,UklGRtYCAABXRUJQVlA4IMoCAACwEQCdASpQAFAAPm0skkakIi6hK5Vc+dANiWMBhAINcASpSEETlyAEcBK45mvkumCq9tfDrXrVaasjiR9lhzx/+y0NBjA0b9GrswkH2Yy5rA87XLCPnF36WRlGZrsd7LQssGT3nVBvhO7zcpK9dBEDUShTZAB2LLDokn5yzvZoNOhn7b/WZ54opv4kJOXdU7U+eF4YxQAA/v8bEe3DVhwPX8eixFRJuJVXX0VOdePnKbsp/SaRCcDtu2pksktThIJfcRfKW5HUyWSWpwczulFU/75YfdrT3KOJG9DnVyk/GeqauinMQP0AfKjHFvIpBNlyRYBA29Jis3GuHzrat/nF7t88w5JGtNsWkJ/fRh9ZxSTsrxxBBbIK/GfeI/09vTAEvfrNVhRA4fLP2PfrH/NbEKG1jZSUPlHOHJzyPc0K/n//STPO1uVEplRfkfyp9unUMmo/K7hb8hiD6hHiIwQMD6Mnf49nsWZTukCNIJtYtye50oBjc+SWfIEyUnsu6HTg4wwKFwKZbh4p+mECZ1qpL1c0QU47TWvqrLxm2AO5yToscSAM5mjLQRBYLhl4EDj0ZPqJNXMneey6teHnisN1Tb77L24a+05Qb67DDnRz+lf1nhNojqXm0mFl3kMFeCS9uUYH+oB2qzk7fv/AHpZPQ8Pf8DCXkn1jl2s9P6eD1x0soMEOUV7CR8nNoZ8JC7d4Dx05qXFG5VFtWEuwmhn+7vBpAAyBkE3GLme/xz/am97UvC6a7p4zd9fkHzz0++tPanrpDuimbIoq/8G6mPDF/T8THlI2JfzMwo2rY1+7U6bNsAH7+bzLxbDJozY1lC1DMFusuPFurXvRd/wef2aPfwJrnYVam207XsDwF6cU+wWKFmv9AP+XFgNBjbvg0QFzLZ6OLlMuJ30dqwkkJQ2XZR82gklo1vXlMeI4CDR53PFztWqQpQqAAAA=","price":"$787.84","d1":0.0,"d7":2.07,"d30":26.59,"y1":null,"vol":"65.37%","chg":"▲ +26.59% +$165.48","chgLbl":"past month","start":"$622.36","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":null,"aboutSub":null,"about":null,"issuer":null,"web":null,"webUrl":null,"key":{"note":"The price did not move in the last 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"65% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"16.97%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $169.72 a year.","held":"5","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Micron Technology. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions Micron Technology.","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Micron Technology yet.","discIntro":"Everything investors say about Micron Technology, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"SPYX","t":"SPYx","n":"S&P 500 ETF xStock","cat":"Stocks","logo":"data:image/webp;base64,UklGRvoDAABXRUJQVlA4IO4DAACwFwCdASpQAFAAPm0skkWkIqGYXE2oQAbEtgCDALK6Yn670/mTeq/jn7O9u/un4W5SGiPPVbs9Q/3K+oj/pP5z1nfxm9hX7TfrX78fSAfzfqCfQA8t/9qvg8/bD9hfZzu6T7NZCvt4iOxkE288wPzx6i6JahbREv1ZEBa672nJjABZkn5hTW//DN9VVt74GmkY1m891bj8TTNxdXAShY8gaO/vb7dWB/860cFMunzhUsM0+1PYo9yHzip2Sncrv0SMRFpIiaQA/vm+F6NH9Gj+jR/Ro+KhOzo3Rr5eG/ozXaXcZrAKgJuWXgucQSpBMSCCvv4VAGqci+6KNLZolwRKsVbn428YgD4QxgexGWo+YhpHIZ57iylKabqPbtBubHxDK0z9HLWhhL3hcxYVls9vyPpahvVdSd+L//RZq/6hrsGhyK8grnvFy4sc2dQR91A9UutaXNWn9nT7im11xIAAKiv2bh16sXCXenaE/Onrbt6WVLtUWT9STYUo15o85Mk2FJGCqtN9Bpp93y527a5/1UrCh458NWy+IhyC7ETppuig016wwZz0bKP6yr/67fw17TH0APSyLjtMgixosWz/KWcTTnZt5CQf7GEMAuf36aHnY34378qNHTYPEh/lnZsNbDrrXTWs8JgeOwv9onnLIBfbQKTPlYFVZrPyB1gVqda0OlldSr0qxI9yU99/CjlKqC1vH4ZIyFFwrPwfYlQ/SStEi/eRCp5dKPehSr2xu0sc+EkTJBOXoDqVPqxdULPPxw4BuQzvVvAYAfaijIrz0WPOHBuz9+g+PPxrIBbfBeqmVr+feZXMgT8VO8Bp7jIJJ6AEGcCUtbOhuST2eaUSR4/c+e8kIIRT2U2mknEyimhAmVftolDroGFt40NW3p2VM/ylmowkBBP/PE0S8dt2Cy06sY0h7fc0Lod8GGrsa8jH5z3CgRJP1rlzFFOeM2xOhueodC6WjmrkUrQKdMMdjoj3NvifjynN+doevwA/d7rkj/l7p9puXNW/ycb+XrbIF/f3HriM+i6+3EgmHGckoIyTP07yrZ+lIyLDM/4s79i8Ft/oOrMhAeCF3/xcuhB9ihp9Ck7LpVRklyRwSvhSeZ8slL34wXN2JXLqX/f5p5DeoyXWqeBVVEcUVrON4o3kvnHJfmmbKVvVMzdv2GiwFCIrKUwLyAv4Ch5JsqfslnehdVZeJ8UgIW5sIpTF1uDke+HmX4Tw7wVULdzGnine9129PdBmBPG5oVPvBQQeV9VW70/2rGn3r653AtM4Gv1AGBzD8XzA2SQF5rr0+dsK1AgZxLsCAxOD10oTKkijQXvrLuIQhN4DhuUAAAAA","price":"$722.08","d1":0.0,"d7":-0.02,"d30":1.18,"y1":null,"vol":"6.17%","chg":"▲ +1.18% +$8.45","chgLbl":"past month","start":"$713.63","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About S&P 500 ETF xStock","aboutSub":"The basics in plain words.","about":"SPYx follows the SPDR S&P 500 fund, which holds shares of the 500 largest listed companies in the United States. Buying it is like buying a small piece of the whole US stock market. It is a tokenized certificate: Backed Assets, a company in Jersey, buys the real fund shares, keeps them with a custodian and issues one token per share. The price moves with the fund, also when stock exchanges are closed. Dividends are added to the token's value instead of being paid out. Not available to people in the United States.","issuer":"Backed Assets (JE) Limited","web":"xstocks.fi","webUrl":"https://xstocks.fi","key":{"note":"The price did not move in the last 24 hours. Prices do not reach back a full year yet.","lvl":"Low","sw":"6% / year","swNote":"Volatility. Moves calmly, like gold.","fee":"22.48%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $224.76 a year.","held":"7","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning S&P 500 ETF xStock. The link opens the full story.","news":[{"src":"CNBC","when":"Today","title":"Trader who made $300 million timing March low makes new bullish S&P 500 bet","url":"https://news.google.com/rss/articles/CBMipwFBVV95cUxQVW8tZDliY3YwdzcwX2JRdmJXVi0tTzRmcWhPSzFmbDhaY0w0eGlSQXY2aFJ3Z1V5dTlLSWxlTjRYY29vNmFUUXhXenYwdXRyWF9GVy13WF9YTlpFa0ttRnlfWGhaNm4zcXg1ck1WOS1VMjVrZVI3UWJvbW16dm9wbVB4eFVjbmJsZDVvbUZZRHUzM0NiWFVab2Z5aUpUTElxTnFsMzV1ONIBrAFBVV95cUxPbkJCTHhDbzhQaEFHTUR6VUJVSDhxaEVwcWxvTUxKc1JTcWhLeDVvVENHQTVMc1RQUGw0eGJmZmVxWEJkNGJZVFBTQWQwYXlPT0NuQlNGc0RiM1NLUkplTFF3M1ZzdGFCU1drZnk4cXhEUGo3ME83SVRJSmcwM0Naa0x3b01WMTFJNFZWTWliaU1tTTN5VjRTMFdscFBlc01FcVI2Wm9zY3B5MkpS?oc=5"},{"src":"Yahoo Finance","when":"Today","title":"8 Losing Months and Still a Winning Year? It Would Be an S&P 500 First Since at Least 1928","url":"https://247wallst.com/investing/2026/12/21/8-losing-months-and-still-a-winning-year-it-would-be-an-sp-500-first-since-at-least-1928/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"The Nasdaq Got a Death Cross and Stocks Took Off. Is the S&P 500 Next?","url":"https://247wallst.com/investing/2026/12/21/the-nasdaq-got-a-death-cross-and-stocks-took-off-is-the-sp-500-next/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Own An S&P 500 Fund? You Own Nvidia's Fall","url":"https://www.trefis.com/stock/spy/articles/637147/own-an-s-p-500-fund-you-own-nvidia-s-fall/2026-12-21?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Stock market today: Dow, S&P 500, Nasdaq edge higher to kick off shortened Christmas trading week","url":"https://news.google.com/rss/articles/CBMi5AFBVV95cUxNNnlGWGt4RlFXellfZkNFcDJsTTRaMXFwaEJDaHhzU01vb29laWRGZDBicHprMnBVb2RGS1FZVWZxajZsbXpmMXByTllteXY3VmxhN1M1RXVpVHMyeUVseG5qM0RveDVqUS1PVFpGRHdTU1lOamYyaTRxbklmSnlTajBKQkpVRkEzYUpjbWlfUEl0OUVVaHd5Vy1fT0pMcmJVMVVCbXp4a1hBYjNUTTk4T210VURWNVRpNUQ4WEYzb2FnRV9JYVZRTmtleEh0U0JKRjNKek5wcTQwUHJZYThGalBNWVI?oc=5"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Introducing xPOs","desc":"Unlocking global access to private markets for investors.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"xStocks Brings 88 Hong Kong-Listed Equities Onchain","desc":"xStocks expands into Asian capital markets with 88 tokenized Hong Kong-listed equities, and more APAC markets to follow.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"Stocks Are Not Yet in Fed Put Territory as Micron Tests the Memory Rebound","desc":"Stocks slide despite lower yields as growth worries and AI funding concerns mount. Explore the Fed’s rate path, Oracle’s financing challenge and what Micron’s earnings could reveal about the resilience of the AI...","by":"Backed Assets (JE) Limited · Dec 15"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about S&P 500 ETF xStock, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"QQQX","t":"QQQx","n":"Nasdaq-100 ETF xStock","cat":"Stocks","logo":"data:image/webp;base64,UklGRgAEAABXRUJQVlA4IPQDAACQFwCdASpQAFAAPm0skkakIiGhLhdK2IANiWwBIgfwC2TO9+AdWFUjwn44c/ry34O5uWzXiE9MXzAfx78gOEA/bvrD/QA8uD9jPgh/bL9uvaA1Xpff9N4U3KcfgOEGV3YytWWOv0Ic235L/g//B7g3619WtCE98GZ757iL+aSIkf4IOCcAzk/KVD2MfgzMbLq5oyQpUx+jNX+3WfdTX398/o5ZRqltcmj8kEVOhgo4RL8az9eOzypUg2iTm7ZdFewVoUcpgAD++y5LyA/ybLybLyA1wHLTBzbvg6eyo9NlTZBd6S1TfnhCkvJAVaklQuUL+1DwMaHihRAsVSu24yIUkov2sVDjvadsw/kMJN/g2tNS4HsMQbxAMSwNd45cPPIKo25qzxiHta2i/kO53KEB60xA/xKN4ypNJopaYIwKyV5NwAOdXb40W2Y2sKlHBNuVpdFbJqj0C9sf92HvVbFr/529GypeIaUUm1Gbw6o/qEV9tlcAosPyLuNzK+HJygmleimu9ZhuetUIBCUu+dcnLnUDNIf5xd9+mj9DNYGLubp4oic247TzdyE6CuJf6vdL+AY4HmBdWCzjWyovSgHwsBlHxcgf8RDPUSxUMeVhH9C3uXV5WYJYpDmuf4ePoIy3v4nv/5+qW2RsOOJdzfIRcdlOO7L28eUM5lmyDwO6GXaPlZ+tyDG5aJHc/MHT8JRBS7mKRz5ncyyPVd3+cszK9bKpq/KqAvzuhGKtwA0q9fILw5gmGVBchdG6+hYs/kap8JTwiql6J29R+7lgerSH+jlVdmgN/NTSAJXW7o4Uwv6tGyfHN8bpp51aQS+X3Ag/kOb2Bwkt9j9aMzq+79t9lmW2LEj/GXyS8iQ65b7LKdXFGpVbSkL5+7c4Dd3iYBOY+Q1JUbU/oDa+5tcSF2wnYTCEDVM2teP1+QRSlc+f0lNNqNQrKVlJv25ZnzngXMPAB0P/CqreTOnB8xP19L8OJhkxCH6e5c3r/vOjVxOocxfrLlYoH0oXTza3j9FhjjCe7dkIgWptovivhJoYVf5z2+0T/GIsLnKM/8DQJAYlREYGCYB1qgOyv+i7BCjk5wDUj2k0qEeyJ2/wA73FPq8/XctnGjJFpDzw0GT4ruuJ8afT1f+M32wcfu5rlGfDf5QiIPRm8Ye5o/CXmIuCkz6XZf6GTcY2z3JAug6t3fYXKaf4nHQmysXuoqp5LD/tlhtXpwp2vpIGo2Arq8z9xh9J8rZKHJvu+t2rK6YL3VQETgzc7AAbaxyqCVlaugVmt96oEKY8hZXU80kUdRTjWtf1xCEouO083o/Po8zPKRhN/cN3eO6vznnvaCCRtOO+5AAAAAAA","price":"$668.01","d1":0.0,"d7":4.27,"d30":6.42,"y1":null,"vol":"18.15%","chg":"▲ +6.42% +$40.29","chgLbl":"past month","start":"$627.72","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About Nasdaq-100 ETF xStock","aboutSub":"The basics in plain words.","about":"QQQx follows the Invesco QQQ fund, which holds the 100 largest companies on the Nasdaq stock exchange, mostly technology firms such as Apple, Microsoft and NVIDIA. It is a tokenized certificate: Backed Assets, a company in Jersey, buys the real fund shares, keeps them with a custodian and issues one token per share. The price moves with the fund, also when stock exchanges are closed. Dividends are added to the token's value instead of being paid out. Not available to people in the United States.","issuer":"Backed Assets (JE) Limited","web":"xstocks.fi","webUrl":"https://xstocks.fi","key":{"note":"The price did not move in the last 24 hours. Prices do not reach back a full year yet.","lvl":"Low","sw":"18% / year","swNote":"Volatility. Moves calmly, like gold.","fee":"23.23%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $232.31 a year.","held":"7","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Nasdaq-100 ETF xStock. The link opens the full story.","news":[{"src":"The Defiant","when":"Today","title":"Anthropic Shares Slide 9% on First Day in Nasdaq-100","url":"https://thedefiant.io/frontier/markets/anthropic-shares-slide-9-on-first-day-in-nasdaq-100"},{"src":"Yahoo Finance","when":"Today","title":"Nasdaq Composite Today: What Investors Need to Know Before the Opening Bell","url":"https://247wallst.com/investing/2026/12/21/nasdaq-composite-today-what-investors-need-to-know-before-the-opening-bell-3/?.tsrc=rss"},{"src":"CNBC","when":"Today","title":"Anthropic is joining the Nasdaq-100. What it means for index fund investors","url":"https://www.cnbc.com/2026/12/21/anthropic-nasdaq-100-index-funds.html"},{"src":"Yahoo Finance","when":"Today","title":"Anthropic's Surprise Nasdaq-100 Entry Could Trigger Millions in ETF Buying","url":"https://finance.yahoo.com/markets/stocks/articles/anthropics-surprise-nasdaq-100-entry-115713184.html?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"If I Were in My 20s, I'd Buy This Nasdaq ETF on the Dip and Hold It Forever","url":"https://www.fool.com/investing/2026/12/21/if-i-were-my-20s-buy-nasdaq-etf-on-dip-hold-forever/?.tsrc=rss"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Introducing xPOs","desc":"Unlocking global access to private markets for investors.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"xStocks Brings 88 Hong Kong-Listed Equities Onchain","desc":"xStocks expands into Asian capital markets with 88 tokenized Hong Kong-listed equities, and more APAC markets to follow.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"Stocks Are Not Yet in Fed Put Territory as Micron Tests the Memory Rebound","desc":"Stocks slide despite lower yields as growth worries and AI funding concerns mount. Explore the Fed’s rate path, Oracle’s financing challenge and what Micron’s earnings could reveal about the resilience of the AI...","by":"Backed Assets (JE) Limited · Dec 15"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about Nasdaq-100 ETF xStock, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"ZEC","t":"ZEC","n":"zCash","cat":"Crypto","logo":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjUwMCAyNTAwIj48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6dXJsKCNsaW5lYXItZ3JhZGllbnQpO308L3N0eWxlPjxsaW5lYXJHcmFkaWVudCBpZD0ibGluZWFyLWdyYWRpZW50IiB4MT0iNzgyLjg0IiB5MT0iMTY1LjkxIiB4Mj0iNzk5LjM0IiB5Mj0iMTY1LjkxIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC04MTU2OC4yIDU1MzcyLjA1KSByb3RhdGUoLTQ1KSBzY2FsZSgxMjIuNDEpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjY2Y4NzI0Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmRjZTU4Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHRpdGxlPno8L3RpdGxlPjxnIGlkPSJMYXllcl8yIiBkYXRhLW5hbWU9IkxheWVyIDIiPjxnIGlkPSJMYXllcl8xLTIiIGRhdGEtbmFtZT0iTGF5ZXIgMSI+PHBhdGggY2xhc3M9ImNscy0xIiBkPSJNMTI2My4wNSwyMjk3LjYxYy01NjkuNiwwLTEwMzQuNTctNDY1LjQzLTEwMzQuNTctMTAzNC41NiwwLTU2OS42LDQ2NS40NC0xMDM0LjU3LDEwMzQuNTctMTAzNC41Nyw1NjkuNiwwLDEwMzQuNTYsNDY1LjQ0LDEwMzQuNTYsMTAzNC41N0MyMjk3LjYxLDE4MzIuNjUsMTgzMi42NSwyMjk3LjYxLDEyNjMuMDUsMjI5Ny42MVoiLz48cGF0aCBkPSJNMTI1MCwyNTAwQzU2Mi41LDI1MDAsMCwxOTM3LjUsMCwxMjUwUzU2Mi41LDAsMTI1MCwwLDI1MDAsNTYyLjUsMjUwMCwxMjUwLDE5MzcuNSwyNTAwLDEyNTAsMjUwMFptMC0yMjIyLjA2Yy01MzQuNTYsMC05NzIuMDYsNDM3LjUtOTcyLjA2LDk3Mi4wNnM0MzcuNSw5NzIuMDYsOTcyLjA2LDk3Mi4wNiw5NzIuMDYtNDM3LjUsOTcyLjA2LTk3Mi4wNlMxNzg0LjU2LDI3Ny45NCwxMjUwLDI3Ny45NFoiLz48cGF0aCBkPSJNMTIyMS4wNSwxNTg4LjU5aDU0MS42N3YyNzAuODRoLTMxOS42djIyOS4xNkgxMTY1LjE4VjE4NjYuNTNIODMxLjg1YzAtOTAuNDQtMTMuNzMtMTgwLjQsNy4xLTI2My43Myw3LjEtNDEuNjcsNTUuNC04My4zNCw5MC40My0xMjUsMTA0LjE3LTEyNSwyMDguMzQtMjUwLDMxOS42MS0zNzUsNDEuNjYtNDguNzcsODMuMzMtOTAuNDQsMTMyLjEtMTQ1LjgzSDg2MC4yNlY2ODYuMTNoMzA1LjM5VjQ1N2gyNzAuODRWNjc5aDMzMy4zM2MwLDkwLjQzLDEzLjczLDE4MC40LTcuMSwyNjMuNzMtNy4xLDQxLjY3LTU1LjQsODMuMzMtOTAuNDQsMTI1LTEwNC4xNiwxMjUtMjA4LjMzLDI1MC0zMTkuNiwzNzVDMTMxMSwxNDkxLjUzLDEyNjkuMzUsMTUzOS44MiwxMjIxLjA1LDE1ODguNTlaIi8+PC9nPjwvZz48L3N2Zz4=","price":"$641.64","d1":-7.04,"d7":-10.74,"d30":-14.14,"y1":41.74,"vol":"107%","chg":"▼ -15.2% -$113.62","chgLbl":"past month","start":"$747.34","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About zCash","aboutSub":"The basics in plain words.","about":"Zcash is a coin from 2016 built on Bitcoin's design with one extra: payments can be shielded so that amounts and addresses stay private. This Solana token is a wrapped version. The Zolana bridge, run by OmniBridge and NEAR Intents, locks real ZEC and issues one token on Solana for each coin locked. The price follows Zcash. On Solana the token has none of Zcash's privacy features; every transfer is public like any other Solana token.","issuer":"OmniBridge and NEAR Intents (bridged from Zcash)","web":"z.cash","webUrl":"https://z.cash","key":{"note":"Went down by $56.52 in 24 hours.","lvl":"High","sw":"108% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"35.96%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $359.65 a year.","held":"16","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning zCash. The link opens the full story.","news":[{"src":"The Defiant","when":"Today","title":"Zcash’s Sapling Pool Shrinks 41%, Mostly Before NU8","url":"https://thedefiant.io/news/blockchains/zcash-s-sapling-pool-shrinks-41-mostly-before-nu8"},{"src":"Yahoo Finance","when":"Yesterday","title":"Tyler Winklevoss Says Zcash Is 'Leading The Way To A Post-Quantum World' But On-Chain Migration Remains Limited","url":"https://stocktwits.com/news-articles/markets/cryptocurrency/zcash-moves-closer-to-quantum-resistance-with-new-upgrade/cNdBrWNRadf?.tsrc=rss"},{"src":"The Defiant","when":"Yesterday","title":"Zcash Draft Sets Out Emergency Freeze for Shielded Pools","url":"https://thedefiant.io/news/blockchains/zcash-draft-sets-out-emergency-freeze-for-shielded-pools"},{"src":"Bankless","when":"Dec 17","title":"Zcash Ships Its First Quantum Defenses on Mainnet With NU8","url":"https://www.bankless.com/read/news/zcash-ships-its-first-quantum-defenses-on-mainnet-with-nu8"},{"src":"Yahoo Finance","when":"Dec 17","title":"Zcash NU8 Quantum Upgrade Just Went Live. What Will It Do?","url":"https://beincrypto.com/zcash-nu8-quantum-upgrade-live/?utm_source=yahoo&amp;utm_medium=syndication&amp;.tsrc=rss"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for zCash yet.","discIntro":"Everything investors say about zCash, in one place. Ask a question or share your view.","discEmpty":null,"posts":[{"a":"Leo Loewe","role":"Markowitz Finance","date":"Oct 16","topic":"Price & performance","text":"Do you guys think zCash can reach 1,500$ until the end of the year ?"}]},{"s":"GOOGLX","t":"GOOGLx","n":"Alphabet xStock","cat":"Stocks","logo":"data:image/webp;base64,UklGRqwDAABXRUJQVlA4IKADAABwFwCdASpQAFAAPm0ukUWkIqGWam8wQAbEsgBmooZ67T17jId8jFbrd/d+dX+q+xP8d+hF0gPMP9gHvj+hP/KeoB/VeoQ/Wb2AP1J9Mb9r/gs/bP9h/awzEDrCUQz9E7zVQXghpJppvlnwP0Ozh3rUGf7h83OYlo2DHAYe1cpuTv/BLiESOhZxFDA1hjQjx8m/NBp7ozhGzBbOBZEr6dnndas/Ml5bxEgn4QA0hydwkWMihDsvijo64HncdJyDUKsJsL0AAP78qUAECG/Iq/6DvDh2DMSB6oOMR5ybhGhHa73ju3gWBKmVFwDjHjv8t9w8Kqmh5SU6xc1o2kVgaNIYEJd1PETJQYLd691CwgPYwV9CajVoN4lMKd2R4lCCPG6COBjSAKN886itV2NAozBM8rzzbbzq2fd/hqqQSRF/zjSUmv/L/kzD+xxeIdcn48wu/xE981BD3RVzn3779R54COo7IlgM2oaLBpP6Xq/SxtNwt6EFcAsG+BeumRntN9K+yUpqfC53l65fstlXQaHBttgELRBPiObjU4+IW0I+EzSNjwiADad6gQ8Ifwot36fALP7hJ9/Ygq8hLwdXBh/R8j5mSLRpMKfnzZ5DTDOKqlk8uk6fSHWb+d6VPwbCA5o8CY5BCVv4vLAA3VNuKpj7neNRNpgDsVit/sQ3i9qCJz3dMy81RFjZxxACe/TMX9hj1hqN9GQu7HVl+0I+yMzSK4VyjadcMlvZ/urd6EO+J9dFZGNMQqHGJ/yCPL3FegJdIn/5Zn5q8bQpAYfgBvC8Mai5j4MlpFe4btA/++0Hu/EktKqSBn4rDf4443D4vuQanSe1ecKL8tpDkt1zxfQQJ48AiSTcqc0B7YA0pmh/+YX+/fdSkCSTK7OothhMsm7qllnAYbmfiNKe9vdRtkmLNJ5Uc0xC5Ok+FkvLdyfOTHX7dgNMH7nZBYHEryAa2gA+W1L0kEfAyQlZZkdlAahu3JMDcAqKoxhV4QyhSvOoVEJIJQRiY9zpj055+A9pVK4H1N1v3DKCv/obhMyigIlEABsa9TxxLALAhOl3xi3wsydi2FwwiG+EC8vITExUJhetVGyfoglfckH92LcQ9Ddk9hTheH4DsxTH9onoeRgx9xSvguiLUvNzLaOThzOfZi8s0dSmoDnctoOKjsYEnsCtgbgKoHRr4Ajk3R1oWb2vggmHlfcD8k/mpbry4USzJFkXtoEKzPI/hWvsld6M0AAA","price":"$289.73","d1":3.35,"d7":null,"d30":null,"y1":null,"vol":"n/a","chg":"▲ +4.63% +$12.82","chgLbl":"since records began","start":"$276.90","since":"Dec 18","ranges":["1D","All"],"aboutH":"About Alphabet xStock","aboutSub":"The basics in plain words.","about":"Exposure to a global technology leader specializing in digital advertising, cloud computing and artificial intelligence.","issuer":null,"web":null,"webUrl":null,"key":{"note":"Went up by $9.38 in 24 hours. Prices do not reach back a full year yet.","lvl":"n/a","sw":"Volatility needs 30 days of prices.","swNote":"?","fee":"6.14%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $61.41 a year.","held":"1","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Alphabet xStock. The link opens the full story.","news":[{"src":"Yahoo Finance","when":"Today","title":"Alphabet's Shares Are Down 16% in 2026, but 1 Analyst Thinks the Stock Has 27% Upside. Time to Buy?","url":"https://www.fool.com/investing/2026/12/21/alphabet-shares-down-16-2026-analyst-thinks-stock-has-upside-time-to-buy/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Futures up as Nvidia and Alphabet fuel rally, OpenAI stops training of experimental model","url":"https://finance.yahoo.com/video/futures-up-as-nvidia-and-alphabet-fuel-rally-openai-stops-training-of-experimental-model-143949397.html?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Alphabet jumps as Google’s Gemini Helium wins praise for lower costs","url":"https://finance.yahoo.com/technology/ai/articles/alphabet-jumps-google-gemini-helium-143154785.html?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Cars.com Climbs, Alphabet Gains on New Model | Stock Movers","url":"https://finance.yahoo.com/video/cars-com-climbs-alphabet-gains-143127960.html?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Futures rise as Nvidia and Alphabet fuel Tech rally","url":"https://finance.yahoo.com/video/futures-rise-as-nvidia-and-alphabet-fuel-tech-rally-135543929.html?.tsrc=rss"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Alphabet xStock yet.","discIntro":"Everything investors say about Alphabet xStock, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"SPCX","t":"SPCX","n":"SpaceX","cat":"Stocks","logo":"data:image/svg+xml;base64,PCEtLSBieSBUcmFkaW5nVmlldyAtLT48c3ZnIHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgdmlld0JveD0iMCAwIDE4IDE4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGZpbGw9InVybCgjYSkiIGQ9Ik0wIDBoMTh2MThIMHoiLz48cGF0aCBkPSJNMTYgNmMtMS4zOS4xMy02LjgyLjg3LTEwLjYgNUg0bC4xNi0uMTZDNC45NCAxMCA4LjQ0IDYuNDcgMTYgNlptLTYuNjEgNWgtMS40bC0xLjIyLS45NC43LS41M0w5LjM5IDExWk01LjQ2IDhsMSAuNzRjLS4yNC4xNS0uNTIuMzItLjc1LjQ5TDQuMDggNy45OWgxLjM4WiIgZmlsbD0iI2ZmZiIvPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYSIgeDE9IjMuMzUiIHkxPSIzLjEyIiB4Mj0iMjEuOSIgeTI9IjI0LjQzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzFBMUUyMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA2MDYwQSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==","price":"$152.81","d1":0.0,"d7":6.7,"d30":16.97,"y1":null,"vol":"41.4%","chg":"▲ +16.97% +$22.17","chgLbl":"past month","start":"$130.64","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About SpaceX","aboutSub":"The basics in plain words.","about":"Develops reusable rockets, spacecraft and the Starlink satellite communications network.","issuer":"BackPack","web":"www.spacex.com","webUrl":"https://www.spacex.com/","key":{"note":"The price did not move in the last 24 hours. Prices do not reach back a full year yet.","lvl":"Medium","sw":"41% / year","swNote":"Volatility. Noticeable ups and downs.","fee":"30.39%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $303.86 a year.","held":"8","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning SpaceX. The link opens the full story.","news":[{"src":"CNBC","when":"Today","title":"SpaceX aborts Starship test flight due to fuel leak","url":"https://www.cnbc.com/2026/12/20/spacex-elon-musk-starship-test-flight.html"},{"src":"CNBC","when":"Dec 17","title":"GOP military oversight chairman sold entire SpaceX stake as scrutiny of Musk mounts","url":"https://www.cnbc.com/2026/12/17/william-timmons-spacex-stock-sale-military-contracts.html"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for SpaceX yet.","discIntro":"Everything investors say about SpaceX, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"NVDAX","t":"NVDAx","n":"NVIDIA xStock","cat":"Stocks","logo":"data:image/webp;base64,UklGRtoDAABXRUJQVlA4IM4DAABQFACdASpQAFAAPm0qkkakIiGhLhLuQIANiWgAxRHh2/5gfjOXf55kBbq6YzxKelH5if1P6nvoMf3PqHvQA8r72V/2d9Iu5yY/2qrvxlxsANJAzojviFGWhuizAtaf/w8eRuZecNmbdxC02BLzcY7HKqSNLQFHBncarIdi3zsy0bMn9pMHvx6tPxuyZYr//WmI5l6iBUcLDfO7kIbxiwKGwM1ooACO88qXlAAA/uJGv93m/7eb/t5vxe9BXidhBLblLskxgkq6cSySdH2viODIOYCYlAFTROvTSZWdgaewC3KSusbjs+NaA/kncLfv/pS5vvzflPSpO6rIlYCeOzFWOWpDel5AhzOEvozNJULPI/9gc0n22Bhj0UN492uWSx3i9HBnwwGP7FkAu7p5G3kRgsMIY+14taLeX/R7B5HXKYJVKBjHr2gVzxG23hSSvc0xYhrRxXGHT3pvxTR05tWidVZzTcOOYBthvn3OO2h3MjeidLJ3WRf3/wBd7ms0s+/4ouD/bLzHjXa1oJQj6TdhqvffbRXcLnlFJwpYNrIElg83jMAhJx7edoax+d5CqGguovsBjjQq5Jj/rI63GcbNVEQyYnWgLjmv2T7dgCXM0Yg9kVPz24qLtoLwgClaMrAn698jqZGVU1KDWNG8OGdtaDO5240x3P2cpra4LqorCUso3/lUs4RhUvWWnk+yzWJlnIZ8yf7POraIn0AnwSYNnpAEkM4xWfM/5pLY49g1ERpYfHxEOey8W77Jh47H2McC2/xUWuOBOT5xXUSYhm4labveW2TijqOjZK+rIv0q7Nten0rumfSg5rbJuajBFYWXfRvWXURz/TUda7b8DyscPtwuuNdN4wjrgxNQw9snA+nn19PApA1MgN5tAPRTZzml5/i/acrbmD3L25tYfABWUor5ANDddtcJgNkV4gseFZX3YAcEP/yLW89DF9284mtxrXJOsUDXhzWmb9qqkqChrgx2uts3d2zXLbEZSaWeN4Yekld5KOVy3x1Yfwyp0UGS1sQwut/TlMaavsyKGO263Rji339Yfk+x+dSr7cUyr7D6kvMvT9DNg9GmuePT2likmLgH2lT4mh4iy9OXuPR7ty9a44ykthqRq4spqZfnc7+sNRWwWBEOZ+JT+//+iwf+j5f6lW9ITlxtVpndVs/wyPuxfLvGgU9dRyWCUOnpHsYhb7ey6+JknYeFAN7fFRTuwykqcS90wFENPassbdehXY3Iw3zi7e/yHiJBsWmAdsEv9wbmOzaH5q0+RTIeAI5sUxfgt5mFizo9eu5QAA==","price":"$143.29","d1":2.94,"d7":12.9,"d30":11.14,"y1":null,"vol":"67.1%","chg":"▲ +11.14% +$14.36","chgLbl":"past month","start":"$128.93","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About NVIDIA xStock","aboutSub":"The basics in plain words.","about":"NVDAx follows the share price of NVIDIA, the company whose chips power most artificial intelligence. It is a tokenized certificate: Backed Assets, a company in Jersey, buys the real NVIDIA shares, keeps them with a custodian and issues one token per share. The price moves with the stock, also when stock exchanges are closed. You do not become a shareholder: there are no voting rights, and dividends are added to the token's value instead of being paid out. Not available to people in the United States.","issuer":"Backed Assets (JE) Limited","web":"xstocks.fi","webUrl":"https://xstocks.fi","key":{"note":"Went up by $4.10 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"67% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"20.42%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $204.24 a year.","held":"8","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning NVIDIA xStock. The link opens the full story.","news":[{"src":"Yahoo Finance","when":"Today","title":"Is Nvidia Stock Heading Below $100? Here's My Honest Answer.","url":"https://www.fool.com/investing/2026/12/21/is-nvidia-stock-heading-below-usd100-here-s-my-honest-answer/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"AI Sentiment Has “Never Been More Negative” Since HSBC Started Tracking It. Time to Buy Nvidia?","url":"https://www.tikr.com/blog/ai-sentiment-has-never-been-more-negative-since-hsbc-started-tracking-it-time-to-buy-nvidia?ref=yahoofinance&amp;tlnk=yf-261221-mx8f878h&amp;.tsrc=rss"},{"src":"Yahoo Finance","when":"Today","title":"Dan Niles is skipping Nvidia for 2027: 'I don't want headwinds'","url":"https://finance.yahoo.com/video/dan-niles-is-skipping-nvidia-for-2027-i-dont-want-headwinds-145758501.html?.tsrc=rss"},{"src":"Protos","when":"Today","title":"Senate bill slams Nvidia with fines, enforcement, and federal chip registry","url":"https://protos.com/senate-bill-slams-nvidia-with-fines-enforcement-and-federal-chip-registry/"},{"src":"Yahoo Finance","when":"Today","title":"Embodied AI Market Forecast to Grow from $3.02 Billion (2025) to $11.95 Billion by 2035, Profiling NVIDIA, Tesla, Boston Dynamics & Other Key Players","url":"https://finance.yahoo.com/technology/ai/articles/embodied-ai-market-forecast-grow-145500526.html?.tsrc=rss"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Introducing xPOs","desc":"Unlocking global access to private markets for investors.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"xStocks Brings 88 Hong Kong-Listed Equities Onchain","desc":"xStocks expands into Asian capital markets with 88 tokenized Hong Kong-listed equities, and more APAC markets to follow.","by":"Backed Assets (JE) Limited · Dec 16"},{"tag":"Official · Issuer","title":"Stocks Are Not Yet in Fed Put Territory as Micron Tests the Memory Rebound","desc":"Stocks slide despite lower yields as growth worries and AI funding concerns mount. Explore the Fed’s rate path, Oracle’s financing challenge and what Micron’s earnings could reveal about the resilience of the AI...","by":"Backed Assets (JE) Limited · Dec 15"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about NVIDIA xStock, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"AAVE","t":"AAVE","n":"Aave","cat":"Crypto","logo":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU0IiBoZWlnaHQ9IjI1NCIgdmlld0JveD0iMCAwIDI1NCAyNTQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjEyNyIgY3k9IjEyNyIgcj0iMTI3IiBmaWxsPSIjOTM5MUY3IiBzdHlsZT0iZmlsbDojOTM5MUY3O2ZpbGw6Y29sb3IoZGlzcGxheS1wMyAwLjU3NjUgMC41Njg2IDAuOTY4Nik7ZmlsbC1vcGFjaXR5OjE7Ii8+CjxwYXRoIGQ9Ik0xMDMuMzkgMTMzLjE5NEMxMTQuMjggMTMxLjQyNiAxMjEuNjc1IDEyMS4xNjQgMTE5LjkwOCAxMTAuMjc0QzExOC4xNCA5OS4zODM4IDEwNy44NzggOTEuOTg4NSA5Ni45ODgyIDkzLjc1NjJDODYuMDk3OSA5NS41MjQgNzguNzAyNiAxMDUuNzg1IDgwLjQ3MDMgMTE2LjY3NkM4Mi4yMzgxIDEyNy41NjYgOTIuNDk5NCAxMzQuOTYxIDEwMy4zOSAxMzMuMTk0WiIgZmlsbD0id2hpdGUiIHN0eWxlPSJmaWxsOndoaXRlO2ZpbGwtb3BhY2l0eToxOyIvPgo8cGF0aCBkPSJNMTU1LjYwMyAxMzMuMTk0QzE2Ni40OTMgMTMxLjQyNiAxNzMuODg4IDEyMS4xNjQgMTcyLjEyIDExMC4yNzRDMTcwLjM1MyA5OS4zODM4IDE2MC4wOTEgOTEuOTg4NSAxNDkuMjAxIDkzLjc1NjJDMTM4LjMxMSA5NS41MjQgMTMwLjkxNSAxMDUuNzg1IDEzMi42ODMgMTE2LjY3NkMxMzQuNDUxIDEyNy41NjYgMTQ0LjcxMiAxMzQuOTYxIDE1NS42MDMgMTMzLjE5NFoiIGZpbGw9IndoaXRlIiBzdHlsZT0iZmlsbDp3aGl0ZTtmaWxsLW9wYWNpdHk6MTsiLz4KPHBhdGggZD0iTTEyNi4yNjIgMzEuMDExN0M3Mi4wMjA2IDMxLjAxMTcgMjguMDQ0NCA3NS44MjU2IDI4LjA1ODYgMTMxLjA4OUg1My4xNDY2QzUzLjE0NjYgODkuNjczNSA4NS42MjI0IDU2LjA5NSAxMjYuMjYyIDU2LjA5NUMxNjYuOTAyIDU2LjA5NSAxOTkuMzc4IDg5LjY3MzUgMTk5LjM3OCAxMzEuMDg5SDIyNC40NjZDMjI0LjQ3NSA3NS44MjU2IDE4MC40OTkgMzEuMDExNyAxMjYuMjYyIDMxLjAxMTdaIiBmaWxsPSJ3aGl0ZSIgc3R5bGU9ImZpbGw6d2hpdGU7ZmlsbC1vcGFjaXR5OjE7Ii8+Cjwvc3ZnPgo=","price":"$93.97","d1":-3.57,"d7":2.37,"d30":-3.96,"y1":-47.77,"vol":"62.07%","chg":"▼ -3.96% -$3.87","chgLbl":"past month","start":"$97.84","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Aave","aboutSub":"The basics in plain words.","about":"AAVE is the governance token of Aave, the largest lending platform on Ethereum, where people lend coins to earn interest and borrow against their holdings. Holders vote on how Aave is run and back a safety fund for bad debts. AAVE reached Solana in 2026 through Wormhole's Native Token Transfers, which burn the token on one network and create the same token on the other, so this is AAVE itself and not a wrapped copy. The lending platform itself stays on Ethereum and its networks.","issuer":"Aave (moved to Solana with Wormhole NTT)","web":"aave.com","webUrl":"https://aave.com","key":{"note":"Went down by $3.48 in 24 hours.","lvl":"High","sw":"62% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"20.49%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $204.86 a year.","held":"5","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Aave. The link opens the full story.","news":[{"src":"Coinbase","when":"Today","title":"Convert MyLovelyCoin MLC to Staked Aave STKAAVE","url":"https://news.google.com/rss/articles/CBMiYkFVX3lxTFBsNGpFTG5Lb3EzM05iQzRhWUt5WWp5aHFJWkdqZ1JIOG9oazV3M1lMR3RqR1JleUdGVGFkX1lOMTlhNElwMnBvRFNFcjl0VXVPUENubEFVMFJfd21Bb2RlM0x3?oc=5"},{"src":"Coinbase","when":"Today","title":"Convert RUM THE SKULL RUM to Aave v3 WETH AWETH","url":"https://news.google.com/rss/articles/CBMiX0FVX3lxTE9TVDRwNGhMSkwyaDhyMURoamY1TEt1anVmajcyVDlfMmxIeXl5TkxRQXhHTVQ0SXRVQ2c4OTRHS2VQSHZIQmxyRl8td3JfSzE4cWNXbjZtamZUanpmV0NR?oc=5"},{"src":"Binance","when":"Today","title":"DexFi Confirms Smart Contract Attack; Bond Fund's Aave Positions Unaffected","url":"https://news.google.com/rss/articles/CBMiZEFVX3lxTE9xX3lNbGFxZXpFd1ZRdDQ5bmdDVFlMcHVKUXg1WHprY2hUNmtWRVpjVW02M2w1aS1Nc3FZQjM2NGtkSV9Rbm1fUXpoaWhLa0VWZXhsQUM3ZWhmQWZ6YXc5Njhuc0E?oc=5"},{"src":"Yahoo Finance","when":"Yesterday","title":"Aave Turned Crypto Market Chaos Into A Near-Record Month, But Its Lending Business Took A Hit","url":"https://stocktwits.com/news-articles/markets/cryptocurrency/aave-turned-crypto-market-chaos-into-a-near-record-month-but-its-lending-business-took-a-hit/cNdBM8jRadg?.tsrc=rss"},{"src":"KuCoin","when":"Dec 19","title":"SEC Staff Examines Yield Controls in Aave and Morpho Lending Pools","url":"https://news.google.com/rss/articles/CBMiogFBVV95cUxNRWw1ZjdzdjlXdTN6djQ1T1FjanRHRkpfcDhzZl9HdmY5bGg1eHk2VDJCcXVuY3ZLVWFoRmdRcGtjdVUtWGxzeTRUU0habUFWQ1gtdDEyQmM3eUg1TmZzTnlLUDd2d0d0bkN0bE1OenlpZXBfNE5aME9jOVZ3RkNNOFRYbGQyd1Z1c0R2SXhiY2hZM1VFX0Y0ME16cUhMOU0zSVE?oc=5"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Risk Stewards: Add and Draw Cap Increases on Aave V4 / 2026.12.21","desc":"LlamaRisk recommends the following parameter changes based on user behavior, on-chain liquidity, and position health observed in the latest review of Aave V4 reserves. Aave V4 Avalanche: Increase the add cap for USAT on...","by":"Aave (moved to Solana with Wormhole NTT) · Today"},{"tag":"Official · Issuer","title":"[ARFC] Onboard XUSD (StraitsX) to Aave V3 Monad","desc":"This ARFC proposes onboarding XUSD, the U.S. dollar-denominated stablecoin issued by StraitsX USD Issuance Pte. Ltd., to the Aave V3 Monad instance as a supplyable and borrowable asset, with collateral functionality...","by":"Aave (moved to Solana with Wormhole NTT) · Today"},{"tag":"Official · Issuer","title":"Risk Stewards: Supply Cap Reductions on Aave V3 / 2026.12.18","desc":"LlamaRisk recommends the following parameter changes based on user behavior, on-chain liquidity, and position health observed in the latest review of Aave V3 reserves. Aave V3 Monad: Reduce supply cap for...","by":"Aave (moved to Solana with Wormhole NTT) · Dec 18"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about Aave, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"MSOL","t":"mSol","n":"Marinade SOL","cat":"Crypto","logo":"data:image/webp;base64,UklGRvoEAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSAUCAAABCjm2tSluVINmZowtOl7JcDtj2AHbqbwIaQXGiGI5lCNmZsbQkVjdXfWfib/6KyImAC7neK3gXPTk5SOmYTg6F7Q8OULdeiu0+haz/bpq2uqVKPw1eR9z3IALZasZ2NQuY6BWporRcy3hxbiR5UvHfkzS/c4vUngXYhLP+yTof4hJjT63isJa+hC70hTRCqLZBf9WTMntgGOtJzFF2TjkZ60sw5HmnZjC200OFC1rpSNsL6wVh61erXyfDc+Tek8tWX1dihFovmbTESOxPYvyQxpMeaZxTeRIhporKi6r0g3EyESa/G06GCk/NKFImaRkSgC1D5SgVsDSpDIQosUgZ40WzvG808IeSxPLE9QEZ6kxK9TghBp+ocZ8UAP93wtqYKgxTA2vUINZakyQmgmLGva808KenDVaOEeEaDGARQsDtQ+UoFYAU5RMCgA/KEFK/jYdjBQM0AGRtuqSiquadBihYhwZyw9pOCjPhHYaOpDl1yUKFr9mg5Yn9Z48yL5PvV7YDasGYbsootYy20PTtko7zcJJ/4k6DOFsK6vCBk4HttXYCsD55ogKaBJuFoXlQ7Fwuf9BLhjhvm9epgWvkPFL574s+x1fIGnF+IUM56NGSFw7sOkWBmqE5IW/Ju+dM+BCoWJ9W2j11d7bqrHqhbo5His4Fz15+YhpGI7OBS1vjnAZAFZQOCDOAgAAMBEAnQEqUABQAD5hKJBFpD+hnCw1VfgGBKa3JaK+Ld2ce22/mA88/z498z3o//S3YBJiuwGYDElkV80/31HuCQ8kTl/LiOFDrPvdaIZNKE54JROG6xjx24LEJmfKv6BzYiC/1Sa6rLu6bYqWyobzhKEbPas9dh2disiV0xo3KlywrWmk4k+eEdSrVhWsPb/6iAAA/veL//9KD//pLL//0bZsAr2bUK/aKV+1WaxlNf9yGWwNcbKVE+yPyY98MQfiNEjnLDorKj0/cDGbQnY2WtHk4ZI4zWnS7kB/GrnlUWm85P8JxkHSNH3bYP1gf0BTdzCUSfLUcu3+j3QaboxuTOe/xXsvXVekeet+7gz1W0qluuab5RJkHbj4k2Ce2HAxbgd6zcD03kSg3utuejZMsMHtrhkb86GUTGc4mComy3+DguiP44LLJAyePBwqM3nKHcfllvFm1J/dAbRfUNp28V8Cx25rDJlqxURY6A94vPt2STkpuBAIRt0TFX32qlTRegc131pRSalq2ihapGPPh6UeiUKVdJ/xGgTDbdKjwCA3jrYmH4k2+Nu8TP69v9qcjMHPKbi+c0pPTNJOnYsjhqFjCTceAQB57y2rVwlBAupapTyBUgcWZvsmpKTgRh0kc2Q5/OzOSLP1a3/UNWeIF0PrSamwuywo2yOGOL/gfsb2V68dA27YSPY7I4sc60Z7sSMbq150+udl4o5rOKE+msU4pNUiXiIufRsNEHIPke5zttz3kdJcy7/JTv06S7TNNPglNljBk0XEzg1pSC25dxxv3X9x6x2P8fSa2kDl7TAmvYC27z15KgNXcHTYfwDucnbE4IX16vPxcejqVjX85fp+/w9Ydly8tNP+TOnVhX/3Y1X/t+UkLtE/20wdBH1EJgU9DFENOHCVp8QhuT/1AsmF0Lql2o5/8NL//0Un/+iPf//Q56AoxWhwOemAAA==","price":"$82.31","d1":-4.27,"d7":0.54,"d30":-15.19,"y1":null,"vol":"67.94%","chg":"▼ -15.19% -$14.75","chgLbl":"past month","start":"$97.06","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About Marinade SOL","aboutSub":"The basics in plain words.","about":"mSOL is a receipt for SOL that Marinade has staked for you. Staking means lending SOL to the computers that run the Solana network, which pays a reward of a few percent a year. One mSOL is worth a little more SOL every two to three days as those rewards come in, and you can swap it back for SOL at any time. Its price therefore follows SOL plus the staking reward. Marinade is one of the oldest staking services on Solana and spreads the SOL over many operators.","issuer":"Marinade Finance","web":"marinade.finance","webUrl":"https://marinade.finance","key":{"note":"Went down by $3.67 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"68% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"24.33%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $243.35 a year.","held":"11","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Marinade SOL. The link opens the full story.","news":[{"src":"The Defiant","when":"Today","title":"Gala Games Warns Against Trading GALA on Solana","url":"https://thedefiant.io/news/hacks/gala-games-warns-against-trading-gala-on-solana"},{"src":"CryptoPotato","when":"Today","title":"Ripple (XRP) ETFs on Track for Worst Month Ever as Solana (SOL) Funds See Minor Gains","url":"https://cryptopotato.com/ripple-xrp-etfs-on-track-for-worst-month-ever-as-solana-sol-funds-see-minor-gains/"},{"src":"The Defiant","when":"Today","title":"Zelle’s Solana Demo Previewed Cross-Border Payments","url":"https://thedefiant.io/converge/tradfi-and-fintech/zelle-s-solana-demo-previewed-cross-border-payments"},{"src":"The Defiant","when":"Yesterday","title":"Solana Opens Public Testnet for Post-Quantum Signing","url":"https://thedefiant.io/news/blockchains/solana-opens-public-testnet-for-post-quantum-signing"},{"src":"Bankless","when":"Dec 14","title":"Velocity Winds Down Solana Perps Exchange, Once Known as Drift","url":"https://www.bankless.com/read/news/velocity-winds-down-solana-perps-exchange-once-known-as-drift"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Marinade SOL yet.","discIntro":"Everything investors say about Marinade SOL, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"HYPE","t":"Hype","n":"Hyperliquid","cat":"Crypto","logo":"data:image/webp;base64,UklGRigEAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSIkCAAABkIRtkyFJ0Vjbtm3btm3be9pnTmvbtnGyObZte9pTseipjKiq0+4lIiYA/mOt3Gfx5rUTWhi1ov6BCPzb5LqjniaMj0aZ8TvLqG9eAcr/1F5tY00omjhSXS0TUTx7tJpKvELK1G4qWou0ftVUUy+RCC+p5jhS28eopE0OGf4sKatan3Fje1ZSxBVknC2j27UEO6I1+lRbvvb5HN9LONNty8UiMzbpuS4jZ+EgZ7tR9tlSPO3zWfCCk3mSPLxkZLmKvDGVAKBeIoru5ehuYpJGAsABFC5cTqd/gdz7AGoliWHeALKphWyfDLAEKSMbE9UMRfakurpnJPipIonuOvIX9q8VT4OPSlNsQyWuGSIR4d3yYstsiji+HclfNREovsuGinx6nQ7jlpWW0/slKvTHRwZEj22dqhjBULHFohdWVGpYCAuiPcr9m1uYCRWclsqkwgKT1jgkrdFgu9bY8rQmN1FrEgO0Jui91ny+yZT7/e7pcw9ccxX0wIUlZGuz4gAAJZqucVPMgakMtgPVQGaZVakKWdomnyxjOgi2c1WEo1c5f6qMESBc87MS4mrBDSLzJCCs7aWA93pYQLQNSDuk8O0GaJhFcsdAA3MLuaQRAPCYIrQmUF/jiqsMAOMJrCOBvG4M01UAgJI/xPYD40Km0X/BGIfI13IcxV6y+JZxorskkNwWWLvkc6wH51W+yCoYB8wHGSIqFwF1PsoomAfc1cPoVoPM8nvTnQWNAP7pEtXX0nIAmm154Or1dHUVUKDuFlFeTxA2GEGhdSNpNoKKh5soTunUBGsksUslQd07CgWkQ8VB7SuyZUXNBg3s9sxWRNy+uqCN3V2eunq8OTurBmhoiZJ6+OcdAFZQOCB4AQAAcAkAnQEqUABQAD5pMJFFpCOhmFsWAEAGhLMG37K8z7f0nemtzDbAeYDoAbwBz7fsSBGRTqENBbB+EM520R9ZJBADDUEvDFdKhdRucGdQhvFR9VuAAP79bkgffN3v//7EeiPAgcx3c+c0TjP4OKQB8SrfzdZpYA0fR/70wGHWBRD78TLnDkLStrw8lde8O6PXTWauTe83swyinAfAaB2rY17J38mGMivx8oEXTv5MIKP/6i3MgSytwDv/83rmvjwsbTgvn5V4uM4mRfLWPPqfAfJel2jAbLbk8KNt99Gd9SsC+NaOzKObFqVn8uRlQAlpC8Fn0bI3PlhYPoL1xCHC0u45v9SGe4dmiiHpL25H+/+8OLx4G//jnAu4AHp4RpzYqaZU0l5dBBCkYA/Evji9akb/hQ7lSSActw6WXL1gzH47/+DX/qyw5GCZ8vHr/w0r3iMAosf//SBmEfm/yvlV9J3dkSniW8qAl1kQQrl/ufBufqOTxGgAAA==","price":"$66.91","d1":1.76,"d7":9.15,"d30":8.84,"y1":null,"vol":"60.8%","chg":"▲ +8.84% +$5.43","chgLbl":"past month","start":"$61.47","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About Hyperliquid","aboutSub":"The basics in plain words.","about":"HYPE is the native token of Hyperliquid, a trading platform for leveraged bets on coin prices that runs on its own blockchain. Hyperliquid uses most of its trading fees to buy back HYPE. On Solana HYPE arrived in 2025 through Wormhole's Native Token Transfers: a token is burned on one network and the same token is created on the other, so this is not a wrapped copy but HYPE itself. The price is the HYPE price.","issuer":"Hyperliquid (moved to Solana with Wormhole NTT)","web":"hyperliquid.xyz","webUrl":"https://hyperliquid.xyz","key":{"note":"Went up by $1.16 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"61% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"21.04%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $210.39 a year.","held":"14","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Hyperliquid. The link opens the full story.","news":[{"src":"KuCoin","when":"Today","title":"Open your eyes wide Don't fall for the $HYPE and $SOL debat","url":"https://news.google.com/rss/articles/CBMic0FVX3lxTE4xQkVuR2l1NXZEaG5GNHNlc3h1cVVCUnNCcFJSV2lUUWctd1dncXN6VERydVRPdnl6M2p4d3pIam9OS05wdUhKdlFIUHZZaVFoSzZkVk9MRUIyOXluazVjOXpDd29jWERJRnRLazBDWWo2OE0?oc=5"},{"src":"KuCoin","when":"Today","title":"Do you think $SOL and $HYPE prices will be at the same price","url":"https://news.google.com/rss/articles/CBMickFVX3lxTFBfVlZHazdZallsdHRWR1J1dldZZUZHM0c1VmI5Yi1IaEN6ZzdEekZXQi1TY19VMmRqdDJJR0RPczVqdll5NkR6Y0hVNWNOYlNob2tQbjgyUGJxNWs0ck5WRDdTU1I3SjloZV9kQWpJRzdmUQ?oc=5"},{"src":"Yahoo Finance","when":"Today","title":"Grayscale Predicts US Institutions Will Trade Hyperliquid Perps and Tokenized Stocks in 2027","url":"https://news.google.com/rss/articles/CBMiqAFBVV95cUxNUkpfT0xzaHBUR2E2WVJmd1ZNLXJrdndMcU45OEV0LTlrbEdQaGUxOG1QbkZhWndlY0l1czZKUXZ5eU0xQ2U3OExCeTFlcm5kUXMxN2ZXQ0dBaG10STBpSzRyNlFsWUlSbGE4WXpLSnh1UWs1NTBLdDQwUlhpeFEtTUdFQ3V3U0FHY3dTcjhWUnVhS19nb3J5bFhpR05RclVIM2R2ZVR4elQ?oc=5"},{"src":"Coinbase","when":"Today","title":"HYPE/USD - Coinbase","url":"https://news.google.com/rss/articles/CBMiY0FVX3lxTE1GcG9aQk9jbnF1bU9XY2NvQVlELWwxeHNsVlRtY19aQjVXcDZWeWtiNDl3WS15RjNhZURkMEF5T1Z6bm9kcXRocmFWSmZQRXo1dW9oQnUxUTRleDZkVksyM2hmMA?oc=5"},{"src":"KuCoin","when":"Today","title":"HYPE/BTC Ratio Hits New High, Surpasses ETH in Open Interest","url":"https://news.google.com/rss/articles/CBMimAFBVV95cUxNb21vVmpCVmREU3REQ2FnMmdGT0JTSU1HcEhRNUQwNVZtb0oxMC1uX1k3S19tUHQwTENqR21xS1hJd2VqbHFLeEJVT014VlA0UWJJVllFZzh2cjVualBNZ3V3QVk4QnpVMnhONHVyZVREd1ZzczBPNjFMUXBMN1RXeU9yODJrMVBNclRialdYVDE0SW5GUlZxYg?oc=5"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Hyperliquid yet.","discIntro":"Everything investors say about Hyperliquid, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"RKLB","t":"RKLB","n":"Rocket Lab","cat":"Stocks","logo":"data:image/webp;base64,UklGRiQBAABXRUJQVlA4IBgBAACwBwCdASpQAFAAPm00l0ikIqIhI/VZGIANiWcAUwTQDcAf/8YJ2uv+cGS8O3vI+XyFtP9C1NXXfvb+bzYC6bjJHJgQjUAAAP78rRAdBwYNTa5U8wiOhW/Ax635dT8+9NsgZT1PmjuLD0IbdbuxHFaw3S4B2FueABMcNOG7dyEOI0NK9xn/VH+9bx9Wfys/LHBpyhe/hC6fA9y2i5AiegBQX54I/vvN8/+QHYleGk7JhAvn//7VUl6BiWMPUbfNmN6e+8nqw9yO8tL/r2ZOH+wZ+4CFKBt1/PntQLhjAZrm/ZlDq+1+FnrtJQ6riXdj6EK/hX+Kj1h3wVw7/38XtWZavhTzpW3pp6aUWvO3Sn2hx5D9AAAAAAAA","price":"$62.48","d1":7.52,"d7":12.24,"d30":35.19,"y1":null,"vol":"73.65%","chg":"▲ +35.19% +$16.26","chgLbl":"past month","start":"$46.22","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About Rocket Lab","aboutSub":"The basics in plain words.","about":"Rocket Lab builds and launches rockets, manufactures spacecraft and satellite components, and provides services that help customers deploy and operate missions in space.","issuer":"Backpack","web":"backpack.app","webUrl":"https://backpack.app/","key":{"note":"Went up by $4.37 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"74% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"6.14%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $61.41 a year.","held":"1","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Rocket Lab. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions Rocket Lab.","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Rocket Lab yet.","discIntro":"Everything investors say about Rocket Lab, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"SOL","t":"SOL","n":"Solana","cat":"Crypto","logo":"data:image/webp;base64,UklGRuQBAABXRUJQVlA4INgBAAAQDACdASpQAFAAPm00lEckIyIhK5qogIANiUAannj9+RppzG3J6mdsj5gP2Z/YD3wNMA3lbylR7JS01MZvBZqKhjTeYXZGESWnnpMp4DgOfgZzHfmA6smFLdZUcyS1jFIaasd3pJL+0QAA/vz4QBF8CObQgoAvKDDQjJcurxWNcUkdx5q3/bnF/xj/Er9rsPuOThhutJH8/LDr779F3InZ2nsk+ICYHvuFa7xW7D5f2PPuraegzinXwZF7RnaMU1CBRVGXkYpjgUeb1HhTv00odL+TvgFa2S7p30De07dtIv76JwXM63mfMhHo4Dco/QRv4SKhjivitJhjFU0y92QZj5Bqb/rq8qVkBaqomyOGhQftBMYkTHY0H3v3yMN5BaUgmviMORbso/jO/luo+knrTfhOe3wup5ub1QvN2MGXB0S1LsHJeG2yxrJp99D0fOoE1VK+nz30nqtH6cp7Mnt0pJwshFI97q2ybH33Cb7/46VsQaqZZ5dLKmfPHtfrIDJHujrr5ZLpftI8szwnVNZ0MSTPIErKdctOiLzmuzj9xcbru1EGuguUy88byfaSxtwGVFV89lOU3z6le4x7mXXhbly+TDp+B+zKZ84+p+RFcpjYAAAAAAAA","price":"$57.82","d1":-4.11,"d7":0.49,"d30":-15.58,"y1":-54.04,"vol":"68.89%","chg":"▼ -15.58% -$10.67","chgLbl":"past month","start":"$68.50","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Solana","aboutSub":"The basics in plain words.","about":"SOL is the native coin of the Solana blockchain, a network built for fast and cheap payments and trading. Nobody issues it centrally: new SOL is created by the network itself as a reward for the computers that keep it running. You need SOL to pay the small fee for every transaction on Solana, which is why almost everyone who uses Solana holds some. Its price moves a lot more than gold or shares.","issuer":"Solana network (no central issuer)","web":"solana.com","webUrl":"https://solana.com","key":{"note":"Went down by $2.48 in 24 hours.","lvl":"High","sw":"69% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"25.2%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $251.97 a year.","held":"33","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Solana. The link opens the full story.","news":[{"src":"The Defiant","when":"Today","title":"Gala Games Warns Against Trading GALA on Solana","url":"https://thedefiant.io/news/hacks/gala-games-warns-against-trading-gala-on-solana"},{"src":"Yahoo Finance","when":"Today","title":"Forward Industries confirms $548M loss in audited 10-K as Solana treasury halves","url":"https://cryptonews.com/news/forward-industries-548m-loss-solana-treasury/?.tsrc=rss"},{"src":"CryptoPotato","when":"Today","title":"Ripple (XRP) ETFs on Track for Worst Month Ever as Solana (SOL) Funds See Minor Gains","url":"https://cryptopotato.com/ripple-xrp-etfs-on-track-for-worst-month-ever-as-solana-sol-funds-see-minor-gains/"},{"src":"The Defiant","when":"Today","title":"Zelle’s Solana Demo Previewed Cross-Border Payments","url":"https://thedefiant.io/converge/tradfi-and-fintech/zelle-s-solana-demo-previewed-cross-border-payments"},{"src":"The Defiant","when":"Yesterday","title":"Solana Opens Public Testnet for Post-Quantum Signing","url":"https://thedefiant.io/news/blockchains/solana-opens-public-testnet-for-post-quantum-signing"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Solana yet.","discIntro":"Everything investors say about Solana, in one place. Ask a question or share your view.","discEmpty":null,"posts":[{"a":"2DzL...urGL","role":null,"date":"Oct 19","topic":"Questions & answers","text":"I like Solana"}]},{"s":"SQQQ","t":"SQQQ","n":"ProShares UltraPro Short QQQ","cat":"Stocks","logo":"data:image/webp;base64,UklGRmICAABXRUJQVlA4IFYCAAAwDACdASpQAFAAPm00lEckIyIhK5cYgIANiUAalqFciYY/bic8PpiKgBPwdYQZGqnba3y5bLcbjtFcRoGN/pOcDO6hMoTmItkPXhDYROYhfljTsVtOiPT+GN4l+LWzbZO4W5cISugVfX/AAP776Ongv+0GVU9rfks8IwrYU+agj4x5Cu7/jGrDLideKows1S9DRYfI3/KB4w1Vb9fh/1SesTcTTZxJk20TSAeQOCF5jOOA0Bwmq9p9t/1NXY3ErhF3g2JAze3LgcfmnTVQH6c9z4m6t/ApvpDV4NtHyXb6FNbZLOKHeAeusCHiDCM0ZUJnk1PiUNIbIcXQwLD26yN85LPFjrn1nBtHeVuiatX93O4G3i3hfrdFbx0ZPKS+i20DrLjRu/9t02e9z8U3Qi2pd6r28rPEfBEctT2HB/+mMVYyqARBHLyGw67anCiknD7OjwIe/VSUeXjUgt0ahebesRBeVJKu0bKopHBTnyG9Ba9aWgExexfJbk9pI5sz9m0739j+p4/gNI+nAQYWs8+bBEzW6cV5CNHz3TrbSQ7iArZd8biovt9wpLJ6HYNanA4MwHtxjrHu20f0oovGjryVgBWPUMJt/ukGbsKq/fAZSZHmTNs0hjHpivN/qjiokUOOmBdCPcnDNsvtFvGgzBv2GDm/GoahnVldZPhqV7MmHu5azV3xzc0WzdRZp6Ty6R9CzQE0ihU6d4GZd0o0oozhwth3gJIzNSnRxGtUTicZ2gWusHDqXXAqgu85/xTXgV8Qu9Q6nHFAa6IQ8g3PrkX7gAAAAAAA","price":"$39.89","d1":0.0,"d7":null,"d30":null,"y1":null,"vol":"n/a","chg":"▼ -5.43% -$2.29","chgLbl":"since records began","start":"$42.18","since":"Dec 18","ranges":["1D","All"],"aboutH":"About ProShares UltraPro Short QQQ","aboutSub":"The basics in plain words.","about":null,"issuer":"Backpack Securities","web":null,"webUrl":null,"key":{"note":"The price did not move in the last 24 hours. Prices do not reach back a full year yet.","lvl":"n/a","sw":"Volatility needs 30 days of prices.","swNote":"?","fee":"6.14%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $61.41 a year.","held":"2","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning ProShares UltraPro Short QQQ. The link opens the full story.","news":[{"src":"Yahoo! Finance Canada","when":"Today","title":"SQQQ Jan 2027 41.500 call (SQQQ270108C00041500) Stock Price, News, Quote & History","url":"https://news.google.com/rss/articles/CBMiZkFVX3lxTE5Hb180VC1qNFZDX0ZGZHBra1hRWXhlVWQ3c0FwS1J5TDBGQXJjVEt6aDdSQkJxeTJ6R1ZlQ0N5cldSb2RZTGhyVzdVMFBMQXB3ZGlJMFJkeG10MVRFRzdNRmFURDRJUQ?oc=5"},{"src":"Yahoo Finance UK","when":"Today","title":"SQQQ Dec 2026 36.000 call (SQQQ261224C00036000) stock price, news, quote and history","url":"https://news.google.com/rss/articles/CBMiZkFVX3lxTE5PdTVzRzBaOE9qZktaZU9fREVwZ05xc2xHbExnMkszUldtVldRcWpFOS1uUjlDazhOaUQ1RGI0Wlo1VFp6SHJ2T3ZMdDZ3d29GQjhCbTZsSWFBOWh5UFUtMnRlejA5QQ?oc=5"},{"src":"Yahoo! Finance Canada","when":"Yesterday","title":"SQQQ Jun 2027 28.000 put (SQQQ270617P00028000) Interactive Stock Chart - Yahoo Finance","url":"https://news.google.com/rss/articles/CBMibkFVX3lxTE11VXkxU19rdmtzemFRMEZHOGxQQWpxVHlYVGRyeUNfcXlHUHZGR0FrOEtMZ2tmZDN6Qjk2Ui1DZFRpSlFRY3pxNlYtY25kZGwzQjhkdUxhdnZ6QWlpQUtTUkFXMHFzRHZPRVFBRzl3?oc=5"},{"src":"Yahoo Finance UK","when":"Yesterday","title":"SQQQ Jan 2027 43.500 call (SQQQ270108C00043500) interactive stock chart","url":"https://news.google.com/rss/articles/CBMibkFVX3lxTE1pdEktS2FyUTE2NFN1VFNuMHRnaUM1NlNhVkdEbzZUZGptUWRtYXRnZ2lSWUZta0t2LVFJTjVTMnk1cHFRclpmMml4X1BpaXBiT2lIaFV3eXc3dEFGR20tb1UtYV9kdk1JUWJiWG9n?oc=5"},{"src":"Yahoo! Finance Canada","when":"Yesterday","title":"SQQQ Jan 2027 53.000 call (SQQQ270108C00053000) Stock Price, News, Quote & History","url":"https://news.google.com/rss/articles/CBMiZkFVX3lxTE9QSmFPcW1GSzJkVzlwODNIZWhXeEJRWUJybHVNMmlkMDl6M2dLbUk4MkVqckQ4TGhxTTZDMWJHUURqdVBJNGxvN3dYZGNYM0VZMHZsTkZjcGwwNjRIMlYxd1dueFZOZw?oc=5"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for ProShares UltraPro Short QQQ yet.","discIntro":"Everything investors say about ProShares UltraPro Short QQQ, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"LINK","t":"LINK","n":"Chainlink","cat":"Crypto","logo":"data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4NCjwhLS0gR2VuZXJhdG9yOiBBZG9iZSBJbGx1c3RyYXRvciAyNi4wLjMsIFNWRyBFeHBvcnQgUGx1Zy1JbiAuIFNWRyBWZXJzaW9uOiA2LjAwIEJ1aWxkIDApICAtLT4NCjxzdmcgdmVyc2lvbj0iMS4wIiBpZD0ia2F0bWFuXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4Ig0KCSB2aWV3Qm94PSIwIDAgODAwIDYwMCIgc3R5bGU9ImVuYWJsZS1iYWNrZ3JvdW5kOm5ldyAwIDAgODAwIDYwMDsiIHhtbDpzcGFjZT0icHJlc2VydmUiPg0KPHN0eWxlIHR5cGU9InRleHQvY3NzIj4NCgkuc3Qwe2ZpbGw6IzMzNUREMjt9DQoJLnN0MXtmaWxsOiNGRkZGRkY7fQ0KPC9zdHlsZT4NCjxjaXJjbGUgY2xhc3M9InN0MCIgY3g9IjM5OS44IiBjeT0iMjk5LjYiIHI9IjIyOS4zIi8+DQo8cGF0aCBjbGFzcz0ic3QxIiBkPSJNMzk5LjEsMTQ2LjdsLTI3LjgsMTZsLTc1LjcsNDMuOGwtMjcuOCwxNnYxNTEuNWwyNy44LDE2bDc2LjQsNDMuOGwyNy44LDE2bDI3LjgtMTZsNzUtNDMuOGwyNy44LTE2VjIyMi41DQoJbC0yNy44LTE2bC03NS43LTQzLjhMMzk5LjEsMTQ2LjdMMzk5LjEsMTQ2Ljd6IE0zMjMuNCwzNDJ2LTg3LjZsNzUuNy00My44bDc1LjcsNDMuOFYzNDJsLTc1LjcsNDMuOEwzMjMuNCwzNDJ6Ii8+DQo8L3N2Zz4NCg==","price":"$7.88","d1":0.0,"d7":10.84,"d30":-7.21,"y1":-37.18,"vol":"49.46%","chg":"▼ -7.21% -$0.61","chgLbl":"past month","start":"$8.50","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Chainlink","aboutSub":"The basics in plain words.","about":"LINK is the token of Chainlink, the service that feeds real-world prices and other data into blockchains. Almost every lending and trading platform relies on Chainlink's price feeds, and the operators who deliver that data are paid in LINK. LINK reached Solana through Chainlink's own bridge, CCIP, so the same company that runs the data service also runs the bridge. The price is the LINK price.","issuer":"Chainlink (moved to Solana with Chainlink CCIP)","web":"chain.link","webUrl":"https://chain.link","key":{"note":"The price did not move in the last 24 hours.","lvl":"Medium","sw":"49% / year","swNote":"Volatility. Noticeable ups and downs.","fee":"23.81%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $238.08 a year.","held":"6","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Chainlink. The link opens the full story.","news":[{"src":"Yahoo Finance","when":"Today","title":"XRP, Stellar and Chainlink Have New Financial-Market Catalysts. Which Could Gain the Most in 2027?","url":"https://247wallst.com/investing/cryptocurrency/2026/12/20/xrp-stellar-and-chainlink-have-new-financial-market-catalysts-which-could-gain-the-most-in-2027/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Dec 19","title":"Prediction: What Could $100 a Month in XRP, Chainlink or Litecoin Be Worth by 2030?","url":"https://247wallst.com/investing/cryptocurrency/2026/12/18/prediction-what-could-100-a-month-in-xrp-chainlink-or-litecoin-be-worth-by-2030/?.tsrc=rss"},{"src":"Yahoo Finance","when":"Dec 18","title":"Why Is the Chainlink (LINK) Price Up This Week? 3 Announcements May Explain It","url":"https://beincrypto.com/why-chainlink-price-up-this-week/?utm_source=yahoo&amp;utm_medium=syndication&amp;.tsrc=rss"},{"src":"Yahoo Finance","when":"Dec 15","title":"Chainlink Brings NYSE Stock Data to More Than 70 Blockchains","url":"https://www.cryptoprowl.com/releases/chainlink-brings-nyse-stock-data-to-more-than-70-blockchains-8399?.tsrc=rss"},{"src":"Yahoo Finance","when":"Dec 14","title":"Chainlink brings S&P stablecoin assessments to Canton Network","url":"https://thepaypers.com/crypto-web3-and-cbdc/news/chainlink-brings-sp-stablecoin-assessments-to-canton-network?.tsrc=rss"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Chainlink’s Post-Quantum Security","desc":"Chainlink’s post-quantum security work is focused on upgrades to protect data and assets against AI-assisted cryptanalysis and quantum threats.","by":"Chainlink (moved to Solana with Chainlink CCIP)"},{"tag":"Official · Issuer","title":"Introducing Chainlink for Prediction Markets","desc":"Chainlink for Prediction Markets delivers accurate outcome data and AI-powered answers, enabling venues to launch more markets and settle faster.","by":"Chainlink (moved to Solana with Chainlink CCIP)"},{"tag":"Official · Issuer","title":"Chainlink Fulcrum: Connecting Institutions to Onchain Financing","desc":"Chainlink Fulcrum is a new end-to-end solution for institutional financing and collateral management across public and private blockchains.","by":"Chainlink (moved to Solana with Chainlink CCIP)"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about Chainlink, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"QUBT","t":"QUBT","n":"Quantum Computing Inc.","cat":"Stocks","logo":"data:image/svg+xml;base64,PCEtLSBieSBUcmFkaW5nVmlldyAtLT48c3ZnIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiB2aWV3Qm94PSIwIDAgMTggMTgiPjxwYXRoIGZpbGw9InVybCgjYWRubmpqb2VlKSIgZD0iTTAgMGgxOHYxOEgweiIvPjxwYXRoIGQ9Ik0zLjkgN0MyLjg1IDcgMiA3LjgzIDIgOC44NHYuMzJDMiAxMC4xNyAyLjg1IDExIDMuOSAxMUg4LjZjLjA5IDAgLjEzLS4xLjA2LS4xNkw2LjkgOS40Nkg1LjE1Yy0uMDYgMC0uMDkuMDctLjA0LjFsLjU2LjQ0SDQuMzRjLS41OSAwLTEuMDctLjQ1LTEuMDctMXMuNDgtMSAxLjA3LTFoMS42OGMuNiAwIDEuMDcuNDUgMS4wNyAxdi4xMmwxLjA3Ljg3Yy4xMy0uMjUuMi0uNTMuMi0uODN2LS4zMkM4LjM2IDcuODMgNy41MSA3IDYuNDYgN0gzLjl6TTE0IDdoLTMuNGMtMS4wNiAwLTEuOTIuODMtMS45MiAxLjg0di4zMmMwIDEuMDEuODYgMS44NCAxLjkyIDEuODRIMTR2LTFoLTIuOThjLS41OSAwLTEuMDctLjQ1LTEuMDctMXMuNDgtMSAxLjA3LTFIMTRWN3ptLjMgMGgxLjN2MWgtMS4zVjd6bTAgMS41aDEuM1YxMWgtMS4zVjguNXoiIGZpbGw9IiNmZmYiLz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImFkbm5qam9lZSIgeDE9IjMuMzUiIHkxPSIzLjEyIiB4Mj0iMjEuOSIgeTI9IjI0LjQzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzFBMUUyMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA2MDYwQSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==","price":"$6.10","d1":1.12,"d7":10.1,"d30":35.65,"y1":null,"vol":"83.15%","chg":"▲ +35.65% +$1.60","chgLbl":"past month","start":"$4.50","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":null,"aboutSub":null,"about":null,"issuer":null,"web":null,"webUrl":null,"key":{"note":"Went up by $0.068 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"83% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"19%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $190.03 a year.","held":"7","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Quantum Computing Inc.. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions Quantum Computing Inc..","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Quantum Computing Inc. yet.","discIntro":"Everything investors say about Quantum Computing Inc., in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"UNI","t":"UNI","n":"Uniswap","cat":"Crypto","logo":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzQxMV80ODYyKSI+CjxjaXJjbGUgY3g9IjMwIiBjeT0iMzAiIHI9IjMwIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjYuMjI1OCAxOC45NTg1QzI1Ljc5MDUgMTguODk2MyAyNS43Njk3IDE4Ljg3NTYgMjUuOTc3IDE4Ljg1NDlDMjYuMzcwOCAxOC43OTI3IDI3LjI4MjkgMTguODc1NiAyNy45MjU0IDE5LjAyMDdDMjkuNDE3OCAxOS4zNzMxIDMwLjc2NTEgMjAuMjg1MSAzMi4xOTUzIDIxLjg4MTFMMzIuNTY4NCAyMi4zMTY0TDMzLjEwNzMgMjIuMjMzNUMzNS40MDgxIDIxLjg2MDQgMzcuNzcxMSAyMi4xNTA2IDM5Ljc0MDIgMjMuMDYyNkM0MC4yNzkxIDIzLjMxMTMgNDEuMTI4OSAyMy44MDg4IDQxLjIzMjYgMjMuOTMzMUM0MS4yNzQgMjMuOTc0NiA0MS4zMzYyIDI0LjI0NDEgNDEuMzc3NyAyNC41MTM1QzQxLjUyMjggMjUuNDg3NyA0MS40NjA2IDI2LjIxMzIgNDEuMTQ5NyAyNi43NzI4QzQwLjk4MzggMjcuMDgzNyA0MC45ODM4IDI3LjE2NjcgNDEuMDg3NSAyNy40MzYxQzQxLjE3MDQgMjcuNjQzNCA0MS40MTkxIDI3Ljc4ODUgNDEuNjQ3MSAyNy43ODg1QzQyLjE0NDYgMjcuNzg4NSA0Mi42NjI4IDI3LjAwMDggNDIuOTExNSAyNS45MDIzTDQzLjAxNTEgMjUuNDY3TDQzLjIwMTcgMjUuNjc0M0M0NC4yNTg4IDI2Ljg1NTcgNDUuMDg3OSAyOC40OTMyIDQ1LjIxMjMgMjkuNjU0TDQ1LjI1MzcgMjkuOTY0OUw0NS4wNjcyIDI5LjY5NTRDNDQuNzU2MyAyOS4yMTg3IDQ0LjQ2NjEgMjguOTA3OCA0NC4wNzIzIDI4LjYzODNDNDMuMzY3NSAyOC4xNjE2IDQyLjYyMTMgMjguMDE2NSA0MC42NTIyIDI3LjkxMjlDMzguODY5NiAyNy44MDkyIDM3Ljg1NCAyNy42NjQxIDM2Ljg1OSAyNy4zMzI1QzM1LjE1OTQgMjYuNzcyOCAzNC4yODg4IDI2LjA0NzQgMzIuMjc4MiAyMy4zNzM1QzMxLjM4NjkgMjIuMTkyIDMwLjgyNzMgMjEuNTQ5NSAzMC4yNjc2IDIxLjAxMDVDMjkuMDQ0NyAxOS44MjkxIDI3LjgyMTggMTkuMjA3MiAyNi4yMjU4IDE4Ljk1ODVaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik00MS42Njg2IDIxLjU5MkM0MS43MSAyMC44MDQzIDQxLjgxMzcgMjAuMjg2MSA0Mi4wNDE3IDE5LjgwOTRDNDIuMTI0NiAxOS42MjI5IDQyLjIwNzUgMTkuNDU3IDQyLjIyODIgMTkuNDU3QzQyLjI0OSAxOS40NTcgNDIuMjA3NSAxOS42MDIxIDQyLjE0NTMgMTkuNzY3OUM0MS45Nzk1IDIwLjIyNCA0MS45NTg4IDIwLjg2NjUgNDIuMDYyNCAyMS41OTJDNDIuMjA3NSAyMi41MjQ3IDQyLjI2OTcgMjIuNjQ5MSA0My4yNjQ2IDIzLjY2NDdDNDMuNzIwNiAyNC4xNDE1IDQ0LjI1OTUgMjQuNzQyNiA0NC40NjY4IDI0Ljk5MTNMNDQuODE5MiAyNS40NDczTDQ0LjQ2NjggMjUuMTE1N0M0NC4wMzE1IDI0LjcwMTEgNDMuMDM2NiAyMy45MTM1IDQyLjgwODYgMjMuODA5OEM0Mi42NjM1IDIzLjcyNjkgNDIuNjQyOCAyMy43MjY5IDQyLjUzOTEgMjMuODMwNkM0Mi40NTYyIDIzLjkxMzUgNDIuNDM1NSAyNC4wMzc4IDQyLjQzNTUgMjQuNjM4OUM0Mi40MTQ4IDI1LjU3MTcgNDIuMjkwNCAyNi4xNTIxIDQxLjk3OTUgMjYuNzUzMkM0MS44MTM3IDI3LjA2NDEgNDEuNzkyOSAyNy4wMDE5IDQxLjkzOCAyNi42NDk1QzQyLjA0MTcgMjYuMzgwMSA0Mi4wNjI0IDI2LjI1NTcgNDIuMDYyNCAyNS4zNjQ0QzQyLjA2MjQgMjMuNTYxMSA0MS44NTUxIDIzLjEyNTggNDAuNTkwNyAyMi40MDA0QzQwLjI3OTggMjIuMjEzOCAzOS43NDA5IDIxLjk0NDMgMzkuNDMgMjEuNzk5M0MzOS4wOTg0IDIxLjY1NDIgMzguODQ5NiAyMS41Mjk4IDM4Ljg3MDMgMjEuNTI5OEMzOC45MTE4IDIxLjQ4ODMgNDAuMTM0NyAyMS44NDA3IDQwLjYxMTUgMjIuMDQ4QzQxLjMzNjkgMjIuMzM4MiA0MS40NjEzIDIyLjM1ODkgNDEuNTQ0MiAyMi4zMzgyQzQxLjYwNjQgMjIuMjc2IDQxLjY0NzkgMjIuMTEwMiA0MS42Njg2IDIxLjU5MloiIGZpbGw9IiNGRjAwN0EiLz4KPHBhdGggZD0iTTI3LjA3NiAyNC42ODA4QzI2LjIwNTUgMjMuNDc4NiAyNS42NDU4IDIxLjYxMzEgMjUuNzcwMiAyMC4yMjQzTDI1LjgxMTYgMTkuNzg5MUwyNi4wMTg5IDE5LjgzMDVDMjYuMzkyIDE5Ljg5MjcgMjcuMDM0NiAyMC4xNDE0IDI3LjM0NTUgMjAuMzI4QzI4LjE3NDYgMjAuODI1NCAyOC41NDc3IDIxLjUwOTUgMjguOTAwMSAyMy4yMDkxQzI5LjAwMzcgMjMuNzA2NiAyOS4xNDg4IDI0LjI4NyAyOS4yMTEgMjQuNDczNUMyOS4zMTQ2IDI0Ljc4NDQgMjkuNzA4NCAyNS41MDk5IDMwLjA0MDEgMjUuOTY1OUMzMC4yNjgxIDI2LjI5NzUgMzAuMTIzIDI2LjQ2MzQgMjkuNjA0OCAyNi40MjE5QzI4LjgxNzEgMjYuMzM5IDI3Ljc2IDI1LjYxMzUgMjcuMDc2IDI0LjY4MDhaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik00MC42MTE2IDMzLjY5NzFDMzYuNTA3NiAzMi4wMzg5IDM1LjA1NjYgMzAuNjA4NyAzNS4wNTY2IDI4LjE4MzZDMzUuMDU2NiAyNy44MzEyIDM1LjA3NzQgMjcuNTQxIDM1LjA3NzQgMjcuNTQxQzM1LjA5ODEgMjcuNTQxIDM1LjI0MzIgMjcuNjY1NCAzNS40Mjk3IDI3LjgxMDVDMzYuMjU4OCAyOC40NzM4IDM3LjE5MTYgMjguNzYzOSAzOS43ODI1IDI5LjEzN0M0MS4yOTU3IDI5LjM2NSA0Mi4xNjYyIDI5LjUzMDkgNDIuOTUzOSAyOS44MDAzQzQ1LjQ2MTkgMzAuNjI5NCA0Ny4wMTY1IDMyLjMyOTEgNDcuMzg5NiAzNC42Mjk5QzQ3LjQ5MzIgMzUuMjkzMiA0Ny40MzEgMzYuNTU3NSA0Ny4yNjUyIDM3LjIyMDhDNDcuMTIwMSAzNy43MzkgNDYuNzA1NiAzOC42OTI1IDQ2LjYwMTkgMzguNzEzMkM0Ni41ODEyIDM4LjcxMzIgNDYuNTM5OCAzOC42MDk2IDQ2LjUzOTggMzguNDQzOEM0Ni40OTgzIDM3LjU3MzIgNDYuMDYzIDM2Ljc0NDEgNDUuMzM3NiAzNi4xMDE1QzQ0LjQ2NyAzNS4zNTUzIDQzLjM0NzcgMzQuNzk1NyA0MC42MTE2IDMzLjY5NzFaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik0zNy43MDk2IDM0LjM4MDdDMzcuNjY4MSAzNC4wNjk4IDM3LjU2NDUgMzMuNjc2IDM3LjUwMjMgMzMuNTEwMUwzNy4zOTg3IDMzLjE5OTJMMzcuNTg1MiAzMy40MjcyQzM3Ljg1NDcgMzMuNzM4MSAzOC4wNjIgMzQuMTExMiAzOC4yNDg1IDM0LjYyOTRDMzguMzkzNiAzNS4wMjMzIDM4LjM5MzYgMzUuMTQ3NiAzOC4zOTM2IDM1Ljc5MDJDMzguMzkzNiAzNi40MTIgMzguMzcyOSAzNi41NTcxIDM4LjI0ODUgMzYuOTA5NUMzOC4wNDEyIDM3LjQ2OTEgMzcuNzkyNSAzNy44NjI5IDM3LjM3OCAzOC4yOTgyQzM2LjYzMTggMzkuMDY1MSAzNS42NTc2IDM5LjQ3OTcgMzQuMjY4OCAzOS42NjYyQzM0LjAyMDEgMzkuNjg3IDMzLjMxNTMgMzkuNzQ5MiAzMi42OTM1IDM5Ljc5MDZDMzEuMTM4OSAzOS44NzM1IDMwLjEwMjUgNDAuMDM5MyAyOS4xNjk4IDQwLjM3MUMyOS4wNDU0IDQwLjQxMjQgMjguOTIxMSA0MC40NTM5IDI4LjkwMDMgNDAuNDMzMkMyOC44NTg5IDQwLjM5MTcgMjkuNTAxNCA0MC4wMTg2IDMwLjAxOTYgMzkuNzY5OUMzMC43NDUxIDM5LjQxNzUgMzEuNDkxMyAzOS4yMzEgMzMuMTI4OCAzOC45NDA4QzMzLjkzNzIgMzguODE2NCAzNC43NjYzIDM4LjY1MDYgMzQuOTczNSAzOC41Njc3QzM3LjAyNTYgMzcuOTI1MSAzOC4wNDEyIDM2LjMyOTEgMzcuNzA5NiAzNC4zODA3WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBkPSJNMzkuNTk1OCAzNy43MTc1QzM5LjA1NjggMzYuNTM2IDM4LjkzMjUgMzUuNDE2NyAzOS4yMjI3IDM0LjM1OTZDMzkuMjY0MSAzNC4yNTYgMzkuMzA1NiAzNC4xNTIzIDM5LjM0NyAzNC4xNTIzQzM5LjM4ODUgMzQuMTUyMyAzOS41MTI4IDM0LjIxNDUgMzkuNjM3MiAzNC4yOTc0QzM5Ljg4NTkgMzQuNDYzMyA0MC40MDQxIDM0Ljc1MzQgNDEuNzMwNyAzNS40Nzg5QzQzLjQwOTYgMzYuMzkwOSA0NC4zNjMxIDM3LjA5NTcgNDUuMDI2NCAzNy45MDRDNDUuNjA2OCAzOC42MDg4IDQ1Ljk1OTEgMzkuNDE3MiA0Ni4xMjUgNDAuNDEyMUM0Ni4yMjg2IDQwLjk3MTcgNDYuMTY2NCA0Mi4zMTkgNDYuMDIxMyA0Mi44Nzg3QzQ1LjU2NTMgNDQuNjQwNSA0NC41Mjg5IDQ2LjA1IDQzLjAxNTggNDYuODU4NEM0Mi43ODc4IDQ2Ljk4MjggNDIuNjAxMyA0Ny4wNjU3IDQyLjU4MDUgNDcuMDY1N0M0Mi41NTk4IDQ3LjA2NTcgNDIuNjQyNyA0Ni44NTg0IDQyLjc2NzEgNDYuNjA5N0M0My4yNjQ2IDQ1LjU1MjUgNDMuMzI2NyA0NC41MzY5IDQyLjk1MzYgNDMuMzk2OUM0Mi43MjU2IDQyLjY5MjEgNDIuMjQ4OSA0MS44NDIzIDQxLjI5NTQgNDAuNDEyMUM0MC4xNTU0IDM4Ljc1MzkgMzkuODg1OSAzOC4zMTg2IDM5LjU5NTggMzcuNzE3NVoiIGZpbGw9IiNGRjAwN0EiLz4KPHBhdGggZD0iTTI0LjE1MzEgNDQuMDYwNEMyNS42ODY5IDQyLjc3NTIgMjcuNTczMSA0MS44NjMyIDI5LjMxNDIgNDEuNTczQzMwLjA2MDQgNDEuNDQ4NyAzMS4zMDQxIDQxLjQ5MDEgMzEuOTg4MSA0MS42NzY3QzMzLjA4NjcgNDEuOTY2OSAzNC4wODE2IDQyLjU4ODcgMzQuNTk5OCA0My4zNTU2QzM1LjA5NzMgNDQuMTAxOCAzNS4zMjUzIDQ0Ljc0NDQgMzUuNTUzMyA0Ni4xNzQ2QzM1LjYzNjIgNDYuNzM0MiAzNS43Mzk4IDQ3LjMxNDYgMzUuNzYwNSA0Ny40MzlDMzUuOTI2NCA0OC4xODUyIDM2LjI1OCA0OC43NjU1IDM2LjY3MjYgNDkuMDc2NUMzNy4zMTUxIDQ5LjU1MzIgMzguNDM0NCA0OS41NzM5IDM5LjUzMyA0OS4xNTk0QzM5LjcxOTUgNDkuMDk3MiAzOS44ODUzIDQ5LjAzNSAzOS44ODUzIDQ5LjA1NTdDMzkuOTI2OCA0OS4wOTcyIDM5LjM2NzEgNDkuNDcwMyAzOC45OTQgNDkuNjU2OEMzOC40NzU5IDQ5LjkyNjMgMzguMDYxMyA1MC4wMDkyIDM3LjUwMTcgNTAuMDA5MkMzNi41MDY3IDUwLjAwOTIgMzUuNjU2OSA0OS40OTEgMzQuOTcyOSA0OC40NTQ2QzM0LjgyNzggNDguMjQ3MyAzNC41Mzc2IDQ3LjY0NjIgMzQuMjg4OSA0Ny4wODY2QzMzLjU2MzQgNDUuNDA3NyAzMy4xOTAzIDQ0LjkxMDIgMzIuMzQwNSA0NC4zNTA1QzMxLjU5NDMgNDMuODczOCAzMC42NDA4IDQzLjc3MDIgMjkuOTE1MyA0NC4xMjI1QzI4Ljk2MTkgNDQuNTc4NiAyOC43MTMxIDQ1LjgwMTUgMjkuMzc2NCA0Ni41NDc3QzI5LjY0NTkgNDYuODU4NiAzMC4xNDMzIDQ3LjEwNzMgMzAuNTU3OSA0Ny4xNjk1QzMxLjMyNDggNDcuMjczMSAzMS45ODgxIDQ2LjY3MiAzMS45ODgxIDQ1LjkwNTFDMzEuOTg4MSA0NS40MDc3IDMxLjgwMTYgNDUuMTE3NSAzMS4zMDQxIDQ0Ljg4OTVDMzAuNjQwOCA0NC41OTkzIDI5LjkxNTMgNDQuOTMwOSAyOS45MzYxIDQ1LjU3MzVDMjkuOTM2MSA0NS44NDI5IDMwLjA2MDQgNDYuMDA4OCAzMC4zMjk5IDQ2LjEzMzFDMzAuNDk1NyA0Ni4yMTYgMzAuNDk1NyA0Ni4yMTYgMzAuMzcxMyA0Ni4xOTUzQzI5Ljc3MDIgNDYuMDcwOSAyOS42MjUyIDQ1LjMyNDcgMzAuMTAxOSA0NC44NDhDMzAuNjgyMyA0NC4yNjc2IDMxLjkwNTIgNDQuNTE2NCAzMi4zMTk3IDQ1LjMyNDdDMzIuNDg1NiA0NS42NTY0IDMyLjUwNjMgNDYuMzE5NyAzMi4zNjEyIDQ2LjczNDJDMzIuMDA4OCA0Ny42NDYyIDMxLjAxMzkgNDguMTIzIDI5Ljk5ODIgNDcuODUzNUMyOS4zMTQyIDQ3LjY2NyAyOS4wMjQxIDQ3LjQ4MDQgMjguMTk0OSA0Ni42MzA2QzI2Ljc0NCA0NS4xMzgyIDI2LjE4NDQgNDQuODQ4IDI0LjExMTYgNDQuNTM3MUwyMy43MTc4IDQ0LjQ3NDlMMjQuMTUzMSA0NC4wNjA0WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTEzLjI1MDYgMTAuNzA5NkMxOC4wODAxIDE2LjU3NTYgMjUuNTIxNCAyNS42OTU3IDI1Ljg5NDUgMjYuMTkzMkMyNi4yMDU0IDI2LjYwNzggMjYuMDgxIDI3LjAwMTYgMjUuNTYyOCAyNy4yOTE4QzI1LjI3MjYgMjcuNDU3NiAyNC42NzE1IDI3LjYyMzQgMjQuMzgxMyAyNy42MjM0QzI0LjA0OTcgMjcuNjIzNCAyMy42NTU5IDI3LjQ1NzYgMjMuMzg2NCAyNy4xODgxQzIzLjE5OTkgMjcuMDAxNiAyMi4zOTE1IDI1LjgyMDEgMjAuNTY3NCAyMi45ODA0QzE5LjE3ODcgMjAuODA0IDE3Ljk5NzIgMTkuMDAwNyAxNy45NzY1IDE4Ljk4QzE3Ljg5MzYgMTguOTM4NSAxNy44OTM2IDE4LjkzODUgMjAuNDIyNCAyMy40NTcyQzIyLjAxODQgMjYuMjk2OCAyMi41MzY2IDI3LjMxMjUgMjIuNTM2NiAyNy40MzY5QzIyLjUzNjYgMjcuNzA2MyAyMi40NTM3IDI3Ljg1MTQgMjIuMTIyIDI4LjIyNDVDMjEuNTYyNCAyOC44NDYzIDIxLjMxMzYgMjkuNTUxMSAyMS4xMjcxIDMxLjAyMjdDMjAuOTE5OCAzMi42NjAyIDIwLjM2MDIgMzMuODIxIDE4Ljc2NDEgMzUuNzkwMUMxNy44MzE0IDM2Ljk1MDkgMTcuNjg2MyAzNy4xNTgxIDE3LjQ1ODMgMzcuNjM0OUMxNy4xNjgxIDM4LjIxNTIgMTcuMDg1MiAzOC41NDY5IDE3LjA0MzcgMzkuMjkzMUMxNy4wMDIzIDQwLjA4MDcgMTcuMDg1MiA0MC41NzgyIDE3LjMxMzIgNDEuMzI0NEMxNy41MjA1IDQxLjk4NzcgMTcuNzQ4NSA0Mi40MjI5IDE4LjMwODEgNDMuMjcyOEMxOC43ODQ5IDQ0LjAxOSAxOS4wNzUxIDQ0LjU3ODYgMTkuMDc1MSA0NC43ODU5QzE5LjA3NTEgNDQuOTUxNyAxOS4xMTY1IDQ0Ljk1MTcgMTkuODYyNyA0NC43ODU5QzIxLjY0NTMgNDQuMzcxMyAyMy4xMTY5IDQzLjY2NjYgMjMuOTI1MyA0Mi43OTZDMjQuNDIyOCA0Mi4yNTcxIDI0LjU0NzIgNDEuOTY2OSAyNC41NDcyIDQxLjIyMDdDMjQuNTQ3MiA0MC43NDQgMjQuNTI2NCA0MC42NDA0IDI0LjQwMjEgNDAuMzUwMkMyNC4xOTQ4IDM5Ljg5NDIgMjMuODAxIDM5LjUyMTEgMjIuOTUxMSAzOC45NDA3QzIxLjgzMTggMzguMTczOCAyMS4zNTUxIDM3LjU1MiAyMS4yMzA3IDM2LjcyMjhDMjEuMTI3MSAzNi4wMTgxIDIxLjI1MTUgMzUuNTQxNCAyMS44NzMzIDM0LjIzNTVDMjIuNTE1OCAzMi44ODgyIDIyLjY4MTcgMzIuMzI4NiAyMi43ODUzIDMwLjk2MDZDMjIuODQ3NSAzMC4wOSAyMi45NTExIDI5LjczNzYgMjMuMTk5OSAyOS40NjgyQzIzLjQ2OTMgMjkuMTc4IDIzLjY5NzMgMjkuMDc0MyAyNC4zMzk5IDI4Ljk5MTRDMjUuMzk3IDI4Ljg0NjMgMjYuMDgxIDI4LjU3NjkgMjYuNjE5OSAyOC4wNTg3QzI3LjA5NjcgMjcuNjIzNCAyNy4zMDM5IDI3LjE4ODEgMjcuMzI0NyAyNi41NDU2TDI3LjM0NTQgMjYuMDY4OEwyNy4wNzU5IDI1Ljc3ODZDMjYuMTAxNyAyNC42NTk0IDEyLjYwOCA5LjgxODM2IDEyLjU0NTggOS44MTgzNkMxMi41MjUxIDkuODE4MzYgMTIuODU2OCAxMC4yMTIyIDEzLjI1MDYgMTAuNzA5NlpNMTkuNjE0IDQwLjE4NDRDMTkuODQyIDM5Ljc5MDUgMTkuNzE3NiAzOS4yOTMxIDE5LjM0NDUgMzkuMDQ0M0MxOC45OTIxIDM4LjgxNjMgMTguNDUzMiAzOC45MiAxOC40NTMyIDM5LjIzMDlDMTguNDUzMiAzOS4zMTM4IDE4LjQ5NDcgMzkuMzk2NyAxOC42MTkgMzkuNDM4MkMxOC44MDU2IDM5LjU0MTggMTguODI2MyAzOS42NDU0IDE4LjY4MTIgMzkuODczNEMxOC41MzYxIDQwLjEwMTUgMTguNTM2MSA0MC4zMDg3IDE4LjcyMjcgNDAuNDUzOEMxOS4wMTI5IDQwLjY4MTggMTkuNDA2NyA0MC41NTc1IDE5LjYxNCA0MC4xODQ0WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTI4LjAwOTIgMjkuMjgxMUMyNy41MTE3IDI5LjQyNjIgMjcuMDM1IDI5Ljk2NTEgMjYuODg5OSAzMC41MDQxQzI2LjgwNyAzMC44MzU3IDI2Ljg0ODUgMzEuNDM2OCAyNi45OTM2IDMxLjYyMzRDMjcuMjIxNiAzMS45MTM1IDI3LjQyODggMzEuOTk2NSAyOC4wMDkyIDMxLjk5NjVDMjkuMTQ5MiAzMS45OTY1IDMwLjEyMzQgMzEuNDk5IDMwLjIyNzEgMzAuODk3OUMzMC4zMzA3IDMwLjQwMDQgMjkuODk1NCAyOS43MTY0IDI5LjI5NDMgMjkuNDA1NUMyOC45ODM0IDI5LjIzOTcgMjguMzQwOCAyOS4xNzc1IDI4LjAwOTIgMjkuMjgxMVpNMjkuMzM1OCAzMC4zMTc1QzI5LjUwMTYgMzAuMDY4OCAyOS40Mzk0IDI5Ljc5OTMgMjkuMTI4NSAyOS42MTI4QzI4LjU2ODkgMjkuMjYwNCAyNy43MTkgMjkuNTUwNiAyNy43MTkgMzAuMDg5NUMyNy43MTkgMzAuMzU5IDI4LjE1NDMgMzAuNjQ5MiAyOC41Njg5IDMwLjY0OTJDMjguODM4MyAzMC42NDkyIDI5LjIxMTQgMzAuNDgzMyAyOS4zMzU4IDMwLjMxNzVaIiBmaWxsPSIjRkYwMDdBIi8+CjwvZz4KPGRlZnM+CjxjbGlwUGF0aCBpZD0iY2xpcDBfNDExXzQ4NjIiPgo8cmVjdCB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIGZpbGw9IndoaXRlIi8+CjwvY2xpcFBhdGg+CjwvZGVmcz4KPC9zdmc+Cg==","price":"$4.45","d1":-0.47,"d7":14.06,"d30":-0.78,"y1":-28.99,"vol":"64.14%","chg":"▼ -0.78% -$0.035","chgLbl":"past month","start":"$4.48","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Uniswap","aboutSub":"The basics in plain words.","about":"UNI is the governance token of Uniswap, the largest trading venue on Ethereum. Holders vote on how Uniswap is run and how its treasury is spent. UNI reached Solana in May 2026 through Wormhole's Native Token Transfers, which burn the token on one network and create the same token on the other, so this is UNI itself and not a wrapped copy. Owning UNI on Solana does not mean Uniswap runs on Solana; the exchange stays on Ethereum and its networks.","issuer":"Uniswap (moved to Solana with Wormhole NTT)","web":"uniswap.org","webUrl":"https://uniswap.org","key":{"note":"Went down by $0.021 in 24 hours.","lvl":"High","sw":"64% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"19.68%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $196.84 a year.","held":"1","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Uniswap. The link opens the full story.","news":[{"src":"KuCoin","when":"Today","title":"USDD PSM Integrated with Uniswap for Zero-Slippage Stablecoin Swaps on Ethereum and BNB Chain","url":"https://news.google.com/rss/articles/CBMixgFBVV95cUxNaEFHVzlZWVR0MGNVSVNnUWhzdnhsSHY3bGZqd0UwTUlyRUtsVzF0d0RBTGpLYk5ibW9ObHBhWnZOOVREMHBGdXI0aG5kMXpwcUVpRmtab2xzRm1NcW1fWHJaRWF0OWp4dU05WTVMSG1sTzQ2TURPeEdTaVhUR1JnR3pXWnFDOFFPS3ZBMFNrQ3A0ZnhQWW01VEZJZ1p5Y1VRTnpUbThwYjNrUklndkdTYjJVQ0lGNGhsQ1N4ajNlVEdrRTMtZEE?oc=5"},{"src":"Yahoo Finance","when":"Today","title":"Uniswap UNI7083 (UNI7083-USD) Live Price, News, Chart & Price History","url":"https://news.google.com/rss/articles/CBMiV0FVX3lxTE5DSGxCelpWLTQyUmJhTUw1cTY2X3NtcldYUWVUZUxvOGp2WW53STdoZjQzd0E1S3AzZEt0aHZqUjRLMjFkOVN4a1JyUGdCMnhfTTJ0RGtZTQ?oc=5"},{"src":"Yahoo Finance","when":"Today","title":"Ethereum Could Keep Beating Bitcoin, Says Van De Poppe — UNI Is His ‘Straightforward’ Trade","url":"https://news.google.com/rss/articles/CBMiogFBVV95cUxNTzZjQ29vdUhDSnlkcXA0dXpDNmRlN0l4QXVhWDVvV0VoeU1UeTU5S3RlOTBkNlE1bU4wUUcweWlxVGZCTjYtRVhEUEh1a0w0MkUxOUtmNEZWX0EtMmpkaWtJcVppVmhYdnhSMlNVam8xekhOeUQyelhncFhWcjRHc2hTVmY0Z25rVHIzV3Z4ZnNJM2dvM3p4Zk1KU25IRzNlN0E?oc=5"},{"src":"Binance","when":"Today","title":"Whale Buys Another 19,999 UNI as 1.31 Million UNI Position Shows More Than $9 Million in Losses","url":"https://news.google.com/rss/articles/CBMiaEFVX3lxTE5KUXp1ZW1fOUFnSnE5eTZUNmpRcG90OURJTThqUFN5VGgtRXpqOHM5ckwtWkdkT1JOcnhTeUhUYWpxQzREWU9Oak1UdWNacGJqS2dFRzJRVHF4WVVmaEVla2NvV29KRUR6?oc=5"},{"src":"KuCoin","when":"Yesterday","title":"Address Sells 648,485 UNI at Loss of $950,000, Previously Held $2.76M Profit","url":"https://news.google.com/rss/articles/CBMiqwFBVV95cUxNdERBRGVaNEswOUNkRWIydFgwNXRGSHAxenFFMXhKaHZNMzlpbTQ4STZNWF9XcnVuenRub2s1X0ZIRGxPUXJvZ1ZHeVd4TG9TNHdUamlBalV6UDNqVGYyQ0pRSmtHMlZUTXNmdGExNkFPdjV2elFBVzVkM05FRlp3cXhGOC1YcGdtaDZlUkFMVUlKOWlYNGlraVhELVA1SGVjNmdYVVA3cHdIS3M?oc=5"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Uniswap yet.","discIntro":"Everything investors say about Uniswap, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"XORCA","t":"xORCA","n":"xORCA","cat":"Crypto","logo":"data:image/webp;base64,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","price":"$1.65","d1":-4.68,"d7":-4.03,"d30":-9.55,"y1":null,"vol":"66.73%","chg":"▼ -10.49% -$0.19","chgLbl":"past month","start":"$1.83","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About xORCA","aboutSub":"The basics in plain words.","about":"xORCA is staked ORCA. ORCA is the governance token of Orca, one of the largest trading venues on Solana. When you stake ORCA you receive xORCA, and each xORCA can be exchanged back for a slowly growing amount of ORCA, because Orca uses part of its trading fees to buy ORCA and add it to the pot. Holders can vote on how Orca is run. Turning xORCA back into ORCA takes a waiting period of seven days.","issuer":"Orca","web":"www.orca.so","webUrl":"https://www.orca.so","key":{"note":"Went down by $0.098 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"67% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"21.25%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $212.51 a year.","held":"14","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning xORCA. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions xORCA.","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for xORCA yet.","discIntro":"Everything investors say about xORCA, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"USDC","t":"US Dollar","n":"USD Coin","cat":"Fiat","logo":"data:image/webp;base64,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","price":"$1.00","d1":0.0,"d7":0.0,"d30":0.0,"y1":-0.03,"vol":"0%","chg":"0% $0.00","chgLbl":"past month","start":"$1.00","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About USD Coin","aboutSub":"The basics in plain words.","about":"USDC is a digital US dollar. For every USDC in circulation, Circle holds one dollar in cash and short-term US government bills and lets holders exchange it back one to one. Circle issues USDC directly on Solana, so this is the original, not a copy made by a bridge. Its price is meant to stay at one dollar, which is why it serves as the cash side of a portfolio. It is not a bank deposit and not covered by deposit insurance.","issuer":"Circle Internet Group","web":"www.circle.com","webUrl":"https://www.circle.com","key":{"note":"The price did not move in the last 24 hours. Almost unchanged over 12 months.","lvl":"Very low","sw":"under 1% / year","swNote":"Volatility. Barely moves.","fee":"36.59%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $365.94 a year.","held":"30","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning USD Coin. The link opens the full story.","news":[{"src":"The Defiant","when":"Today","title":"Initia Remains Halted After $3.5 Million USDC Theft","url":"https://thedefiant.io/news/hacks/initia-remains-halted-after-3-5-million-usdc-theft"},{"src":"The Defiant","when":"Today","title":"US Bank Converts USDC to Dollars in Its First Live Stablecoin Fund Subscription","url":"https://thedefiant.io/converge/tradfi-and-fintech/us-bank-converts-usdc-to-dollars-in-its-first-live-stablecoin-fund-subscription"},{"src":"The Defiant","when":"Yesterday","title":"Raiffeisen Tests USDC for Corporate Cross-Border Payments","url":"https://thedefiant.io/converge/tradfi-and-fintech/raiffeisen-tests-usdc-for-corporate-cross-border-payments"},{"src":"The Block","when":"Dec 18","title":"Binance adds USDC-settled perpetuals for chip stocks, gold and silver","url":"https://www.theblock.co/news/markets/2026-12-18-binance-adding-usdc-settled-perpetuals-chip-stocks-precious-metals-456186"},{"src":"Bankless","when":"Dec 7","title":"NYSE Owner's Futures Exchange Moves to Allow USDC as Margin","url":"https://www.bankless.com/read/news/nyse-owner-s-futures-exchange-moves-to-allow-usdc-as-margin"}],"newsEmpty":null,"repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[{"tag":"Official · Issuer","title":"Micropayments and Nanopayments Explained, With Examples","desc":"Learn how micropayments and nanopayments work, what limits small payments, and how blockchain micropayments support pay-per-use APIs, media, AI tools, and more.","by":"Circle Internet Group · Dec 18"},{"tag":"Official · Issuer","title":"Circle PQ Registry: Post-Quantum Wallet Key Records","desc":"Explore Circle’s PQ Registry, an onchain record linking wallet addresses to post-quantum keys and learn what registration does and does not establish.","by":"Circle Internet Group · Dec 18"},{"tag":"Official · Issuer","title":"Papaya Finance: Building Recurring Crypto Payments With USDC","desc":"Papaya Finance co-founder Sergey Kravtsov has launched 11 businesses. Here’s how perseverance, not a straight line, led him to non-custodial USDC payments.","by":"Circle Internet Group · Dec 16"}],"repFoot":"The short description is the issuer's own wording. The link opens their note.","discIntro":"Everything investors say about USD Coin, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"JUP","t":"JUP","n":"Jupiter","cat":"Crypto","logo":"data:image/webp;base64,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","price":"$0.19","d1":-5.28,"d7":-5.59,"d30":-15.55,"y1":-2.61,"vol":"69.62%","chg":"▼ -15.55% -$0.035","chgLbl":"past month","start":"$0.23","since":"Nov 21","ranges":["1D","1W","1M","1Y","All"],"aboutH":"About Jupiter","aboutSub":"The basics in plain words.","about":"JUP is the governance token of Jupiter, the most used trading router on Solana. When you swap one coin for another, Jupiter searches all venues on Solana for the best price. JUP was handed out to users in January 2024 and lets holders vote in the Jupiter community on how the platform develops and spends its money. It does not pay out a share of Jupiter's income by itself.","issuer":"Jupiter","web":"jup.ag","webUrl":"https://jup.ag","key":{"note":"Went down by $0.011 in 24 hours.","lvl":"High","sw":"70% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"21.62%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $216.19 a year.","held":"15","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning Jupiter. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions Jupiter.","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for Jupiter yet.","discIntro":"Everything investors say about Jupiter, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]},{"s":"STONK","t":"STONK","n":"StonkFun","cat":"Crypto","logo":"data:image/webp;base64,UklGRtoBAABXRUJQVlA4IM4BAAAQCgCdASpQAFAAPm0wlkekIqIhJnZrMIANiWcA1X8ty6KIIEO31U6ESkcfaSA1TbAzG8xLRrxoOC1tuzyBjHPcanpoaMMGP95mkwfHpAbc+7izVezZcP1mAAD+8U2v/V352/U97H//Ngf+3n/gj2lADJ8JP5wrujmh+tk7xBQEXKLcGhuXD6/a+eYzBafMcibCYi4d1qlVNwnm6/a5O5rdwjid8fvVT0A/0Y/OVbArzi0EQhNd0+Muq5eRY9Ob/3ojFCA+WzmrG65zwszMYNerOCvJi56/u+f3zQbCRRrpGgJqsCefAEzImdtQLdjxeYnjmZaxcwAvO+bHPpfmmW4pVwlpZhQxhnW2zxr2W/XD0rtchIjk2kQpQD+THw5nR2C6LTe6B79PIRqcgtiASPSFhiUfiEiA7dcWgigGtB0OkfzjePoJuIduQ6S0MFeheiBjQ+zvEMCijG10kYkvVfdJr5i0vFVDS+XVd5sTOtSE9GwE7PVmCKA1R0/Rn/5hjDz5rxOp2VVG8K9bfQLgOcgC3JHjkIpkQEDf1l8lSPrUOC7Mxqu6/LlC1XI9GQMmt9Pu1XUeoxOHM5N1/gFm0bHU0IFN4Ah4D8/4gAAAAAA=","price":"$0.057","d1":-7.42,"d7":-0.98,"d30":75.61,"y1":null,"vol":"206%","chg":"▲ +75.61% +$0.025","chgLbl":"past month","start":"$0.033","since":"Nov 21","ranges":["1D","1W","1M","All"],"aboutH":"About StonkFun","aboutSub":"The basics in plain words.","about":"STONK is the own token of StonkFun, a Solana platform launched in 2026 where anyone can create a new coin and pair it with a tokenized stock, a currency or a meme. The platform charges a one percent fee on all trading and uses part of it to buy back and burn STONK. Holding STONK does not give you any share in the S&P 500 or in any company. It is a very young and speculative token whose price can move extremely fast in both directions.","issuer":"StonkFun","web":"www.stonkfun.xyz","webUrl":"https://www.stonkfun.xyz","key":{"note":"Went down by $0.0046 in 24 hours. Prices do not reach back a full year yet.","lvl":"High","sw":"206% / year","swNote":"Volatility. Can rise or fall a lot within weeks.","fee":"39.82%","feeUnit":"per year","feeNote":"Displayed fee rate on $1,000: $398.18 a year.","held":"11","heldOf":"of 56","heldNote":"Held by some investors."},"newsIntro":"Here you find the latest news mentioning StonkFun. The link opens the full story.","news":[],"newsEmpty":"No recent news mentions StonkFun.","repIntro":"Here you find short reports you can read in a few minutes. These are research from our Quant Desk, and official notes from Markowitz Finance and from the issuer.","reps":[],"repFoot":"No reports for StonkFun yet.","discIntro":"Everything investors say about StonkFun, in one place. Ask a question or share your view.","discEmpty":["Nobody has written about this asset yet.","Be the first. A question is a good start."],"posts":[]}];
const NODATA = [{ t: "SGOVx", n: "Treasury Bond ETF xStock" }, { t: "SLVx", n: "Silver xStock" }];

const PERIODS: { v: Period; label: string }[] = [
  { v: "24h", label: "24h" }, { v: "7d", label: "7 days" }, { v: "1m", label: "1 month" }, { v: "3m", label: "3 months" },
];
const RANGE_LABEL: Record<string, string> = { "1D": "1 day", "1W": "1 week", "1M": "1 month", "1Y": "1 year", "All": "All" };
const HELP = {
  chg: "How much the price changed over the last 24 hours, 7 days and 12 months. Blue with an arrow up means it went up, gold with an arrow down means it went down.",
  sw: "Volatility shows how strongly the price swings up and down over a year. Higher means bigger jumps in both directions. The marks show where gold and Bitcoin sit on the same scale.",
  fee: "The fee rate shown when this asset sits in a Markowitz Finance portfolio. It is calculated from trading fees and does not offset price drops.",
  held: "Live portfolios are portfolios on Markowitz Finance that hold real money right now. This shows how many of them hold this asset.",
};

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }
// 3-month values are not on the live page: deterministic EXAMPLE values
function ex3m(t: string, d30: number | null): number | null {
  if (d30 === null) return null;
  const r = rng(hash(t + "3m"))();
  return Math.round((d30 * 1.6 + (r - 0.5) * 14) * 100) / 100;
}
function changeFor(a: Asset, p: Period): number | null {
  if (p === "24h") return a.d1; if (p === "7d") return a.d7; if (p === "1m") return a.d30; return ex3m(a.t, a.d30);
}
function pts(seed: string, pct: number, n: number): number[] {
  const rand = rng(hash(seed)); const out: number[] = [0]; let v = 0;
  const vol = Math.max(0.6, Math.abs(pct) * 0.35 + 0.8);
  for (let i = 1; i < n; i++) { v += (rand() - 0.5) * vol; out.push(v); }
  const end = out[n - 1];
  return out.map((y, i) => y - (end * i) / (n - 1) + (pct * i) / (n - 1));
}
function Spark({ seed, pct, color, w, h, n, sw, cls }: { seed: string; pct: number; color: string; w: number; h: number; n: number; sw: number; cls: string }) {
  const p = pts(seed, pct, n);
  const min = Math.min(...p, 0), max = Math.max(...p, 0), span = max - min || 1;
  const y = (v: number) => 3 + (h - 6) * (1 - (v - min) / span);
  const d = p.map((v, i) => (i ? "L" : "M") + ((i / (p.length - 1)) * (w - 4) + 1).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  return (
    <svg className={cls} width={w} height={h} viewBox={"0 0 " + w + " " + h} aria-hidden="true" style={{ flexShrink: 0 }}>
      <line x1={1} x2={w - 1} y1={y(0)} y2={y(0)} stroke="var(--mk-grey)" strokeWidth={1} strokeDasharray="1.5 3" opacity={0.7} />
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={w - 3} cy={y(p[p.length - 1])} r={2.4} fill={color} />
    </svg>
  );
}
// Total value held: EXAMPLE values (no real figure available)
function exHeldUsd(a: Asset): number { const n = parseInt(a.key.held || "0", 10); return n ? Math.round(n * (800 + rng(hash(a.t + "held"))() * 3200)) : 0; }
function fmtK(v: number): string {
  if (v < 1000) return "<$1k";
  const k = Math.round(v / 100) / 10;
  if (k < 1000) return "$" + k.toFixed(1) + "k";
  return "$" + (Math.round(v / 1e5) / 10).toFixed(1) + "M";
}
function holders(a: Asset): number { return parseInt(a.key.held || "0", 10) || 0; }
const isZero = (v: number): boolean => Math.abs(v) < 0.005;
function Pct({ v, big }: { v: number | null; big?: boolean }) {
  const cls = "mk-mono mk-pct" + (big ? " mk-pctb" : "");
  if (v === null) return <span className={cls} style={{ color: "var(--mk-grey)" }}>n/a</span>;
  if (isZero(v)) return <span className={cls} style={{ color: "var(--mk-grey)" }}>0%</span>;
  const up = v > 0;
  return <span className={cls} style={{ color: up ? "var(--mk-up)" : "var(--mk-down)" }}>{(up ? "↗ +" : "↘ ") + v.toFixed(2) + "%"}</span>;
}
function Logo({ a, size }: { a: { t: string; logo: string | null }; size: number }) {
  const [bad, setBad] = useState(false);
  if (!a.logo || bad) return <span className="mk-ph" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>{a.t.slice(0, 2).toUpperCase()}</span>;
  return <img src={a.logo} alt="" width={size} height={size} onError={() => setBad(true)} style={{ width: size, height: size, borderRadius: 999, objectFit: "cover", flexShrink: 0, background: "#fff", boxShadow: "0 0 0 1px var(--mk-stone)" }} />;
}
function SearchField({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const clear = () => { onChange(""); ref.current?.focus(); };
  return (
    <div className="mk-search">
      <svg width={14} height={14} viewBox="0 0 16 16" aria-hidden="true"><circle cx={7} cy={7} r={5} fill="none" stroke="currentColor" strokeWidth={1.8} /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" /></svg>
      <input ref={ref} type="search" aria-label={label} placeholder={placeholder} value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Escape") { e.preventDefault(); clear(); } }} />
      {value && <button type="button" aria-label="Clear search" onClick={clear}>×</button>}
    </div>
  );
}

function DetailChart({ a, range, pct, start, days, color }: { a: Asset; range: string; pct: number; start: number; days: number; color: string }) {
  const W = 600, H = 190;
  const p = pts(a.t + range, pct, 64);
  const min = Math.min(...p, 0), max = Math.max(...p, 0), span = max - min || 1;
  const y = (v: number) => 14 + (H - 28) * (1 - (v - min) / span);
  const xAt = (i: number) => (i / (p.length - 1)) * (W - 8) + 2;
  const d = p.map((v, i) => (i ? "L" : "M") + xAt(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  const [hi, setHi] = useState<number | null>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1)));
    setHi(Math.round(f * (p.length - 1)));
  };
  const priceAt = (i: number) => dateBack(Math.round(days * (1 - i / (p.length - 1))), days >= 365) + " · " + fmtUsd(start * (1 + p[i] / 100));
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = p.length - 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setHi((h) => Math.max(0, Math.min(n, (h ?? n) + (e.key === "ArrowLeft" ? -1 : 1)))); }
    else if (e.key === "Home") { e.preventDefault(); setHi(0); } else if (e.key === "End") { e.preventDefault(); setHi(n); }
  };
  return (
    <div className="mk-chartbox" tabIndex={0} role="group" aria-label="Price chart, use arrow keys to step through prices" onKeyDown={key} onBlur={() => setHi(null)} style={{ position: "relative", touchAction: "pan-y" }} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHi(null)} onPointerUp={(e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") setHi(null); }}>
      <svg viewBox={"0 0 " + W + " " + H} width="100%" height={H} preserveAspectRatio="none" aria-hidden="true" style={{ display: "block" }}>
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="var(--mk-grey)" strokeDasharray="3 5" strokeWidth={1} opacity={0.6} vectorEffect="non-scaling-stroke" />
        <path d={d + " L " + (W - 6) + " " + H + " L 2 " + H + " Z"} fill={color} opacity={0.08} />
        <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {hi !== null && <line x1={xAt(hi)} x2={xAt(hi)} y1={0} y2={H} stroke="var(--mk-ink)" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
      </svg>
      <span className="mk-sr" aria-live="polite">{hi !== null ? priceAt(hi) : ""}</span>
      {hi !== null && <span className="mk-mono mk-tip" style={{ left: Math.min(88, Math.max(12, (hi / (p.length - 1)) * 100)) + "%" }}>{priceAt(hi)}</span>}
    </div>
  );
}

function fmtUsd(v: number): string {
  const dg = v >= 1 ? 2 : 3;
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: dg, maximumFractionDigits: dg });
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dateBack(days: number, year?: boolean): string {
  const d = new Date(2026, 11, 21); d.setDate(d.getDate() - days);
  return MON[d.getMonth()] + " " + d.getDate() + (year ? ", " + d.getFullYear() : "");
}
// Change for a chart range. 1D/1W/1M/1Y use the live % values; "All" is live only where the chart starts at records-begin, otherwise EXAMPLE.
function rangeInfo(a: Asset, r: string): { pct: number; lbl: string; since: string; example: boolean; start: number | null; days: number } {
  const live = parseFloat(a.chg.replace(/[^0-9.+-]/g, " ").trim().split(/\s+/)[0]) || 0;
  const liveStart = parseFloat(a.start.replace(/[$,]/g, "")) || null;
  if (r === "1D") return { pct: a.d1 ?? 0, lbl: "past day", since: dateBack(1), example: false, start: null, days: 1 };
  if (a.chgLbl !== "past month") return { pct: live, lbl: a.chgLbl, since: a.since, example: false, start: liveStart, days: daysSince(a.since) };
  if (r === "1W") return { pct: a.d7 ?? 0, lbl: "past week", since: dateBack(7), example: a.d7 === null, start: null, days: 7 };
  if (r === "1Y") return { pct: a.y1 ?? 0, lbl: "past year", since: dateBack(365, true), example: a.y1 === null, start: null, days: 365 };
  if (r === "All") { const e = (a.y1 ?? a.d30 ?? 0) * 1.4 + 12; return { pct: Math.round(e * 100) / 100, lbl: "since records began", since: "Jan 2025", example: true, start: null, days: 720 }; }
  return { pct: live, lbl: a.chgLbl, since: a.since, example: false, start: liveStart, days: 30 };
}
function daysSince(lbl: string): number {
  const m = MON.indexOf(lbl.slice(0, 3)); const d = parseInt(lbl.slice(4), 10);
  if (m < 0 || !d) return 30;
  const t = new Date(2026, m, d); if (t > new Date(2026, 11, 21)) t.setFullYear(2025);
  return Math.max(1, Math.round((new Date(2026, 11, 21).getTime() - t.getTime()) / 86400000));
}

function Help({ id, open, toggle }: { id: string; open: boolean; toggle: (id: string) => void }) {
  return <button type="button" className="mk-q" aria-expanded={open} aria-label="What does this mean?" onClick={() => toggle(id)}>?</button>;
}

function Detail({ a, onBack, onGo, upC, downC, ctx }: { a: Asset; onBack: () => void; onGo: (s: string) => void; upC: string; downC: string; ctx?: { label: string; list: Asset[] } }) {
  const [range, setRange] = useState("1M");
  const [toast, setToast] = useState(false);
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { backRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const k = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) onBack(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onBack]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(false), 4000); return () => clearTimeout(t); }, [toast]);
  const ri = rangeInfo(a, range);
  const endV = parseFloat(a.price.replace(/[$,]/g, "")) || 0;
  const startV = ri.start ?? endV / (1 + ri.pct / 100);
  const diff = endV - startV;
  const [help, setHelp] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const toggle = (id: string) => setHelp((h) => (h === id ? null : id));
  const nav = ctx ? ctx.list : ASSETS;
  const idx = nav.findIndex((x) => x.s === a.s);
  const prev = nav[(idx - 1 + nav.length) % nav.length], next = nav[(idx + 1) % nav.length];
  const up = ri.pct > 0;
  const flat = isZero(ri.pct);
  const chgText = flat ? "0% $0.00" : (up ? "↗ +" : "↘ ") + ri.pct.toFixed(2) + "% " + (diff >= 0 ? "+" : "-") + fmtUsd(Math.abs(diff));
  const color = flat ? "var(--mk-grey)" : up ? upC : downC;
  const swPct = parseFloat(a.key.sw) || 0;
  const held = parseInt(a.key.held || "0", 10), heldOf = parseInt((a.key.heldOf || "of 1").replace("of ", ""), 10) || 1;
  const hits = q.trim() ? ASSETS.filter((x) => (x.n + " " + x.t).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  return (
    <div className="mk-detail">
      <div className="mk-top">
        <button ref={backRef} type="button" className="mk-back" onClick={onBack} aria-label={ctx ? "Back to " + ctx.label : "Back to assets"}>
          <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3.5L5.5 9l5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{ctx ? ctx.label : "Assets"}</span>
        </button>
        <span className="mk-mono mk-count">{idx + 1}/{nav.length}</span>
        <div style={{ display: "flex", gap: 2 }}>
          <button type="button" className="mk-icon" aria-label={"Previous: " + prev.n} onClick={() => onGo(prev.s)}>‹</button>
          <button type="button" className="mk-icon" aria-label={"Next: " + next.n} onClick={() => onGo(next.s)}>›</button>
        </div>
      </div>

      <header className="mk-dhead">
        <Logo a={a} size={44} />
        <div style={{ minWidth: 0 }}>
          <h1 className="mk-dname">{a.n}</h1>
          <div className="mk-dmeta"><span className="mk-mono">{a.t}</span> · {a.cat}</div>
        </div>
      </header>

      <div className="mk-price mk-mono">{a.price}</div>
      <div className="mk-chgline"><span className="mk-mono" style={{ color, fontWeight: 600 }}>{chgText}</span>{ri.example && <span className="mk-ex">example</span>}</div>

      <div className="mk-chart">
        <div className="mk-chart-start mk-mono">{fmtUsd(startV)}</div>
        <DetailChart a={a} range={range} pct={ri.pct} start={startV} days={ri.days} color={color} />
        <div className="mk-axis mk-mono"><span>{ri.since}</span><span>Now</span></div>
      </div>
      <div className="mk-ranges" role="group" aria-label="Chart range">
        {a.ranges.map((r) => <button key={r} type="button" aria-pressed={r === range} aria-label={RANGE_LABEL[r]} className={r === range ? "on" : ""} onClick={() => setRange(r)}>{r}</button>)}
      </div>
            <p className="mk-small">Prices in US dollars. Hover or touch the chart to see the price on a given day.</p>

      <section className="mk-sec">
        <h3 className="mk-h3">Latest news</h3>
                {a.news.length > 0 ? (
          <div className="mk-news">
            {a.news.map((n, i) => (
              <a key={i} className="mk-newsrow" href={n.url || undefined} target="_blank" rel="noreferrer">
                <span className="mk-newsmeta">{n.src}{n.when ? " · " + n.when : ""}</span>
                <span className="mk-newstitle">{n.title}</span>
                <span className="mk-link">Read the full story</span>
              </a>
            ))}
          </div>
        ) : a.newsEmpty && <p className="mk-body">{a.newsEmpty}</p>}
      </section>

      <section className="mk-sec">
        <h3 className="mk-h3">Key figures</h3>
        <p className="mk-intro">Tap the ? next to a figure if you want to know what it means.</p>
        <div className="mk-kf">
          <div className="mk-kfrow">
            <div className="mk-kfh">Price change <Help id="chg" open={help === "chg"} toggle={toggle} /></div>
            <div className="mk-kfvals">
              <span><small>24h</small><Pct v={a.d1} big /></span>
              <span><small>7 days</small><Pct v={a.d7} big /></span>
              {a.y1 !== null && <span><small>1 year</small><Pct v={a.y1} big /></span>}
            </div>
            <div className="mk-small">{a.key.note}</div>
            {help === "chg" && <div className="mk-helptx">{HELP.chg}</div>}
          </div>
          <div className="mk-kfrow">
            <div className="mk-kfh">Price swings <Help id="sw" open={help === "sw"} toggle={toggle} /></div>
            <div className="mk-kfbig"><b>{a.key.lvl}</b> <span className="mk-mono">{a.key.sw}</span></div>
            <div className="mk-bar"><i style={{ width: Math.min(100, swPct) + "%" }} /><em style={{ left: "15%" }} /><em style={{ left: "40%" }} /></div>
            <div className="mk-marks"><span style={{ left: "15%" }}>Gold ~15%</span><span style={{ left: "40%" }}>Bitcoin ~40%</span></div>
            <div className="mk-small">{a.key.swNote}</div>
            {help === "sw" && <div className="mk-helptx">{HELP.sw}</div>}
          </div>
          {a.key.fee && (
            <div className="mk-kfrow">
              <div className="mk-kfh">Fee income <Help id="fee" open={help === "fee"} toggle={toggle} /></div>
              <div className="mk-kfbig"><b className="mk-mono">{a.key.fee}</b> <span className="mk-mono">{a.key.feeUnit}</span></div>
              <div className="mk-small">{a.key.feeNote}</div>
              {help === "fee" && <div className="mk-helptx">{HELP.fee}</div>}
            </div>
          )}
          {a.key.held && (
            <div className="mk-kfrow">
              <div className="mk-kfh">Held in live portfolios <Help id="held" open={help === "held"} toggle={toggle} /></div>
              <div className="mk-kfbig"><b className="mk-mono">{a.key.held}</b> <span className="mk-mono">{a.key.heldOf}</span></div>
              <div className="mk-bar"><i style={{ width: Math.min(100, (held / heldOf) * 100) + "%" }} /></div>
              <div className="mk-small">{a.key.heldNote}</div>
              <div className="mk-kfh" style={{ marginTop: 12 }}>Total value held by Markowitz users</div>
              <div className="mk-kfbig"><b className="mk-mono">{fmtK(exHeldUsd(a))}</b> <span className="mk-ex">example</span></div>
              {help === "held" && <div className="mk-helptx">{HELP.held}</div>}
            </div>
          )}
        </div>
      </section>

      {a.aboutH && (
        <section className="mk-sec">
          <h3 className="mk-h3">{a.aboutH}</h3>
          {a.aboutSub && <p className="mk-intro">{a.aboutSub}</p>}
          {a.about && <p className="mk-body">{a.about}</p>}
          <dl className="mk-dl">
            {a.issuer && <><dt>Issuer</dt><dd>{a.issuer}</dd></>}
            {a.web && <><dt>Website</dt><dd>{a.webUrl ? <a className="mk-link" href={a.webUrl} target="_blank" rel="noreferrer">{a.web}</a> : a.web}</dd></>}
          </dl>
        </section>
      )}

      <section className="mk-sec">
        <h3 className="mk-h3">Latest reports</h3>
        <p className="mk-intro">{a.repIntro}</p>
        {a.reps.map((r, i) => (
          <div key={i} className="mk-newsrow">
            <span className="mk-newsmeta">{r.tag}</span>
            <span className="mk-newstitle">{r.title}</span>
            <span className="mk-body" style={{ fontSize: "var(--fs-sm)" }}>{r.desc}</span>
            <span className="mk-newsmeta">{r.by}</span>
            <span className="mk-link">Open the note</span>
          </div>
        ))}
        {a.repFoot && <p className="mk-small" style={{ marginTop: 10 }}>{a.repFoot}</p>}
      </section>

      <section className="mk-sec">
        <h3 className="mk-h3">Discussion</h3>
        <p className="mk-intro">{a.discIntro}</p>
        <div className="mk-compose">Ask a question or share a view...</div>
        <div className="mk-discbar"><span className="mk-pill">All topics{a.posts.length ? " " + a.posts.length : ""}</span><span className="mk-seg"><b>Newest</b><span>Most helpful</span></span></div>
        {a.posts.map((p, i) => (
          <div key={i} className="mk-post">
            <div className="mk-postmeta"><b>{p.a}</b>{p.role && <span className="mk-pill">{p.role}</span>}<span className="mk-grey">{p.date}</span></div>
            <span className="mk-pill">{p.topic}</span>
            <p className="mk-body" style={{ margin: "6px 0" }}>{p.text}</p>
            <div className="mk-grey mk-small">Helpful · Answer</div>
          </div>
        ))}
        {a.discEmpty && a.discEmpty.map((t, i) => <p key={i} className={i ? "mk-small" : "mk-body"} style={{ margin: "8px 0 0" }}>{t}</p>)}
      </section>

      <section className="mk-sec">
        <SearchField value={q} onChange={setQ} placeholder="Type an asset name" label="Type an asset name" />
        {hits.map((h) => (
          <button key={h.s} type="button" className="mk-hit" onClick={() => { setQ(""); onGo(h.s); }}>
            <Logo a={h} size={28} /><span className="mk-name">{h.n}</span><span className="mk-mono mk-grey">{h.t}</span>
          </button>
        ))}
      </section>

      <div className="mk-cta">
        <button type="button" className="mk-btn mk-primary" onClick={() => setToast(true)}>Add to portfolio</button>
        <button type="button" className="mk-btn" onClick={() => setToast(true)}>Test portfolio</button>
      </div>
      <div className="mk-toast" role="status" aria-live="polite">{toast ? "Prototype – not functional" : ""}</div>
    </div>
  );
}

function App() {
  const theme = useGrokTheme();
  const dark = theme.kind === "dark";
  const upC = dark ? "#8fb0f0" : "#2b4c8c";
  const downC = dark ? "#e8c766" : "#8a6100";
  const [period, setPeriod] = useState<Period>("24h");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const origin = useRef<{ key: string; y: number } | null>(null);
  const open = (s: string, key: string) => { if (!sel) origin.current = { key, y: window.scrollY }; setSel(s); };
  const close = () => setSel(null);
  useEffect(() => {
    if (sel) { top.current?.scrollIntoView({ block: "start" }); return; }
    const o = origin.current; if (!o) return;
    requestAnimationFrame(() => { window.scrollTo(0, o.y); refs.current[o.key]?.focus({ preventScroll: true }); });
  }, [sel]);

  const movers = useMemo(() => [...ASSETS].filter((a) => a.d1 !== null).sort((x, y) => Math.abs(y.d1 || 0) - Math.abs(x.d1 || 0)).slice(0, 4), []);
  const [sortBy, setSortBy] = useState<string>("default");
  const [smOpen, setSmOpen] = useState<boolean>(false);
  const smRef = useRef<HTMLDivElement | null>(null);
  const smBtn = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!smOpen) return;
    const d = (ev: globalThis.PointerEvent) => { if (smRef.current && !smRef.current.contains(ev.target as Node)) setSmOpen(false); };
    document.addEventListener("pointerdown", d);
    requestAnimationFrame(() => (smRef.current?.querySelector('.mk-smenu [aria-checked="true"]') as HTMLButtonElement | null)?.focus());
    return () => document.removeEventListener("pointerdown", d);
  }, [smOpen]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = ASSETS.filter((a) => !s || a.n.toLowerCase().includes(s) || a.t.toLowerCase().includes(s));
    if (sortBy === "default") return f;
    const dir = sortBy === "desc" ? -1 : 1;
    return [...f].sort((x, y) => { const cx = changeFor(x, period), cy = changeFor(y, period); if (cx === null && cy === null) return 0; if (cx === null) return 1; if (cy === null) return -1; return (cx - cy) * dir; });
  }, [q, sortBy, period]);
  const nodata = NODATA.filter((a) => { const s = q.trim().toLowerCase(); return !s || a.n.toLowerCase().includes(s) || a.t.toLowerCase().includes(s); });
  const [wide, setWide] = useState(false);
  useEffect(() => { const m = window.matchMedia("(min-width:1024px)"); const f = () => setWide(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const plabel = PERIODS.find((o) => o.v === period)?.label || period;
  const cur = sel ? ASSETS.find((a) => a.s === sel) || null : null;

  return (
    <div ref={top} className={"mk" + (dark ? " mk-dark" : "")} style={{ ["--mk-up" as string]: upC, ["--mk-down" as string]: downC } as Record<string, string>}>
      <style>{CSS}</style>
      <div className="mk-wrap">
        <nav className="mk-nav" aria-label="App">
          {["PORTFOLIO", "ASSETS", "LEADERBOARD", "DELEGATES", "RESEARCH", "ABOUT"].map((n) => <span key={n} className={n === "ASSETS" ? "on" : ""}>{n}</span>)}
        </nav>

        <main>
        {cur ? <Detail key={cur.s} a={cur} onBack={close} onGo={(s: string) => setSel(s)} upC={upC} downC={downC} /> : (
          <>
            <h1 className="mk-sr">Assets</h1>
            <section aria-label="Moving today">
              <div className="mk-movers">
                {movers.map((a) => (
                  <button key={a.s} ref={(el: HTMLButtonElement | null) => { refs.current["m:" + a.s] = el; }} type="button" className="mk-mover" onClick={() => open(a.s, "m:" + a.s)}>
                    <Logo a={a} size={28} />
                    <span className="mk-movn">{a.n}</span>
                    <Pct v={a.d1} />
                  </button>
                ))}
              </div>
            </section>

            <div className="mk-bar1">
              <label className="mk-sel">
                <span className="mk-sr">Change period</span>
                <select value={period} onChange={(e: ChangeEvent<HTMLSelectElement>) => setPeriod(e.target.value as Period)}>
                  {PERIODS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
                </select>
                <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
              </label>
              <SearchField value={q} onChange={setQ} placeholder="Search assets" label="Search assets by name or ticker" />
              <div className="mk-sortw" ref={smRef} onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => { if (e.key === "Escape" && smOpen) { e.preventDefault(); setSmOpen(false); smBtn.current?.focus(); } }}>
                <button ref={smBtn} type="button" className={"mk-sortbtn" + (sortBy !== "default" ? " on" : "")} aria-label="Sort by return" aria-haspopup="true" aria-expanded={smOpen} onClick={() => setSmOpen((o) => !o)}>
                  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21 16-4 4-4-4" /><path d="M17 20V4" /><path d="m3 8 4-4 4 4" /><path d="M7 4v16" /></svg>
                </button>
                {smOpen && (
                  <div className="mk-smenu" role="radiogroup" aria-label="Sort by return">
                    {[["default", "Default"], ["desc", "Return: high to low"], ["asc", "Return: low to high"]].map(([v, l]) => (
                      <button key={v} type="button" role="radio" aria-checked={sortBy === v} onClick={() => { setSortBy(v); setSmOpen(false); smBtn.current?.focus(); }}>
                        <span>{l}</span><span className="mk-schk" aria-hidden="true">{sortBy === v ? "✓" : ""}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <ul className="mk-list">
              {list.map((a) => {
                const c = changeFor(a, period);
                const col = c === null || isZero(c) ? "var(--mk-grey)" : c > 0 ? upC : downC;
                return (
                  <li key={a.s}><button ref={(el: HTMLButtonElement | null) => { refs.current["r:" + a.s] = el; }} type="button" className="mk-row" onClick={() => open(a.s, "r:" + a.s)} aria-label={a.n + ", " + a.price + ", " + (c === null ? "no data" : isZero(c) ? "unchanged" : (c > 0 ? "up " : "down ") + Math.abs(c).toFixed(2) + "%") + " in " + plabel + (wide && holders(a) ? ", " + holders(a) + (holders(a) === 1 ? " holder" : " holders") : "")}>
                    <Logo a={a} size={40} />
                    <span className="mk-who">
                      <span className="mk-nm"><span className="mk-name">{a.t}</span><span className="mk-full">{a.n}</span></span>
                      <span className="mk-mono mk-pr">{a.price}</span>
                    </span>
                    <span className="mk-mono mk-dcol">{holders(a) ? holders(a) + (holders(a) === 1 ? " holder" : " holders") : "–"}</span>
                    <span className="mk-mono mk-dcol">{holders(a) ? <>{fmtK(exHeldUsd(a))} held<sup>*</sup></> : "–"}</span>
                    <span className="mk-right">
                      {c !== null && !isZero(c) && <Spark cls="mk-sp-l" seed={a.t + period} pct={c} color={col} w={76} h={30} n={28} sw={1.8} />}
                      {c !== null && !isZero(c) && <Spark cls="mk-sp-s" seed={a.t + period} pct={c} color={col} w={44} h={24} n={10} sw={2} />}
                      <Pct v={c} />
                    </span>
                  </button></li>
                );
              })}
              {nodata.map((a) => (
                <li key={a.t}><div className="mk-row mk-dis">
                  <Logo a={{ t: a.t, logo: null }} size={40} />
                  <span className="mk-who"><span className="mk-nm"><span className="mk-name">{a.t}</span><span className="mk-full">{a.n}</span></span><span className="mk-mono mk-pr">n/a</span></span>
                  <span className="mk-mono mk-dcol">–</span><span className="mk-mono mk-dcol">–</span><span className="mk-right"><Pct v={null} /></span>
                </div></li>
              ))}
              {list.length === 0 && nodata.length === 0 && <li className="mk-empty">No asset found</li>}
            </ul>
          </>
        )}
        </main>

        <p className="mk-note">Preview with live data from markowitz.finance (21 Dec 2026): names, logos, prices, 24h / 7 days / 1 month %, key figures, news, reports, discussion. Example data: all sparkline and chart shapes (only start and end prices are real), the 3-month %, the total value held by Markowitz users (*), and the "All" chart range where the live page has no long history.</p>
      </div>
    </div>
  );
}

const CSS =
  "@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');" +
  ".mk{--mk-paper:#f3f0e9;--mk-stone:#d5cfc3;--mk-ink:#141414;--mk-grey:#59544b;--mk-head:#e8e3d8;--mk-blue:#2b4c8c;--mk-focus:#2b4c8c;--mk-fieldb:#857f73;" +
  "--fs-name:clamp(15px,calc(13.4px + 0.358vw),18px);--fs-price:clamp(13px,calc(11.95px + 0.238vw),15px);--fs-pct:clamp(14px,calc(13.5px + 0.12vw),15px);--fs-sm:clamp(12.5px,calc(12px + 0.12vw),13.5px);--fs-body:clamp(15px,calc(14.5px + 0.12vw),16px);--fs-h3:clamp(24px,calc(20px + 1vw),32px);" +
  "background:var(--mk-paper);color:var(--mk-ink);font-family:'Schibsted Grotesk',system-ui,sans-serif;padding:12px 12px 40px;min-height:100%;box-sizing:border-box;overflow-x:clip}" +
  ".mk.mk-dark{--mk-paper:#141414;--mk-stone:#383838;--mk-ink:#f4f1ea;--mk-grey:#aca69b;--mk-head:#222222;--mk-blue:#8fb0f0;--mk-focus:#7fa3e8;--mk-fieldb:#8a857b}" +
  ".mk *{box-sizing:border-box}.mk-wrap{max-width:860px;margin:0 auto}" +
  ".mk-mono{font-family:'JetBrains Mono',ui-monospace,monospace}.mk-grey{color:var(--mk-grey)}" +
  ".mk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  ".mk button{font-family:inherit;color:inherit}.mk button:focus-visible,.mk a:focus-visible,.mk select:focus-visible{outline:2px solid var(--mk-focus);outline-offset:2px}" +
  ".mk-nav{display:flex;gap:18px;overflow-x:auto;font-size:11.5px;letter-spacing:.1em;font-weight:500;padding:10px 0 12px;border-bottom:1px solid var(--mk-stone);margin-bottom:10px;scrollbar-width:none}" +
  ".mk-nav span{white-space:nowrap;padding-bottom:4px;color:var(--mk-grey)}.mk-nav span.on{color:var(--mk-ink);border-bottom:2px solid var(--mk-blue)}" +
  ".mk-movh{font-size:var(--fs-sm);margin:6px 2px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".mk-movers{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}" +
  ".mk-mover{display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 12px 6px 8px;border:1px solid var(--mk-fieldb);border-radius:2px;background:transparent;cursor:pointer;flex-shrink:0;font-size:var(--fs-sm)}" +
  ".mk-movn{font-weight:600;white-space:nowrap}" +
  ".mk-bar1{display:flex;align-items:center;gap:6px;padding:12px 0 8px;flex-wrap:nowrap}" +
  ".mk-sel{position:relative;display:inline-flex;align-items:center;flex-shrink:0}" +
  "@media(min-width:641px){.mk-bar1 .mk-search{flex:0 1 260px}}.mk-sortw{position:relative;margin-left:auto;flex-shrink:0}" +
  ".mk-sortbtn{position:relative;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--mk-fieldb);border-radius:2px;background:transparent;color:var(--mk-ink);cursor:pointer;padding:0}.mk-sortbtn::after{content:'';position:absolute;inset:-4px}.mk-sortbtn.on,.mk-sortbtn[aria-expanded=true]{background:var(--mk-ink);color:var(--mk-paper);border-color:var(--mk-ink)}.mk-sortbtn:focus-visible,.mk-smenu button:focus-visible{outline:2px solid var(--mk-focus);outline-offset:2px}" +
  ".mk-smenu{position:absolute;right:0;top:calc(100% + 6px);z-index:20;min-width:210px;padding:4px;background:var(--mk-paper);border:1px solid var(--mk-fieldb);border-radius:2px;box-shadow:0 8px 24px rgba(0,0,0,.18);display:flex;flex-direction:column}.mk-smenu button{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:0 10px;border:0;border-radius:2px;background:transparent;color:var(--mk-ink);font:inherit;font-size:13.5px;text-align:left;cursor:pointer;white-space:nowrap}.mk-smenu button:hover{background:var(--mk-head)}.mk-schk{font-weight:700;width:16px;text-align:center}" +
  ".mk-list>li,.lb-pd-list>li{list-style:none!important}.mk-list>li::marker,.lb-pd-list>li::marker{content:none}" +
  ".mk-sel select{appearance:none;-webkit-appearance:none;background:transparent;border:1px solid var(--mk-fieldb);border-radius:2px;min-height:36px;padding:0 28px 0 12px;color:var(--mk-ink);font-family:inherit;font-size:clamp(13px,calc(12.47px + 0.119vw),14px);font-weight:600;cursor:pointer}" +
  ".mk-sel select option{color:#141414;background:#fff}.mk-sel svg{position:absolute;right:11px;pointer-events:none}" +
  ".mk-search{flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:36px;padding:0 0 0 12px;border:1px solid var(--mk-fieldb);background:var(--mk-head);border-radius:2px;color:var(--mk-ink)}" +
  ".mk-search:focus-within{outline:2px solid var(--mk-focus);outline-offset:1px}" +
  ".mk-search input{flex:1;min-width:0;height:34px;border:none;background:transparent;color:var(--mk-ink);font-family:inherit;font-size:clamp(13px,calc(12.47px + 0.119vw),14px);outline:none;-webkit-appearance:none}" +
  ".mk-search input::placeholder{color:var(--mk-grey);opacity:1}.mk-search input::-webkit-search-cancel-button{display:none}" +
  ".mk-search button{width:44px;height:44px;margin:-4px 0;flex-shrink:0;border:none;border-radius:999px;background:transparent;font-size:18px;line-height:1;cursor:pointer}" +
  ".mk-list{border-top:1px solid var(--mk-stone);list-style:none;margin:0;padding:0}.mk-list li{margin:0;padding:0}" +
  ".mk-tip{position:absolute;top:0;transform:translateX(-50%);font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--mk-ink);color:var(--mk-paper);pointer-events:none;white-space:nowrap}" +
  ".mk-ex{font-size:11px;color:var(--mk-grey);border:1px dashed var(--mk-fieldb);border-radius:999px;padding:0 6px}" +
  ".mk-toast:empty{padding:0;background:transparent}.mk-chartbox:focus-visible{outline:2px solid var(--mk-focus);outline-offset:2px}" +
  ".mk-toast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:var(--mk-ink);color:var(--mk-paper);padding:10px 16px;border-radius:12px;font-size:13px;z-index:60;max-width:90vw}" +
  ".mk-row{width:100%;display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:12px;padding:10px 4px;min-height:64px;border:none;border-bottom:1px solid var(--mk-stone);background:transparent;text-align:left;cursor:pointer}" +
  ".mk-row:hover{background:color-mix(in srgb,var(--mk-head) 45%,transparent)}.mk-dis{cursor:default}.mk-dis:hover{background:transparent}" +
  ".mk-who{display:flex;flex-direction:column;min-width:0;gap:2px}" +
  ".mk-nm{display:flex;align-items:baseline;gap:6px;min-width:0;white-space:nowrap}" +
  ".mk-name{font-size:var(--fs-name);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:0;max-width:100%}" +
  ".mk-full{font-size:var(--fs-sm);color:var(--mk-grey);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}" +
  ".mk-pr{font-size:var(--fs-price);white-space:nowrap;opacity:.9}" +
  ".mk-right{display:flex;align-items:center;justify-content:flex-end;gap:10px;min-width:0}" +
  ".mk-pct{font-size:var(--fs-pct);font-weight:600;white-space:nowrap}.mk-right .mk-pct{min-width:88px;text-align:right}" +
  ".mk-sp-s{display:none}.mk-dcol{display:none;font-size:13px;color:var(--mk-grey);white-space:nowrap;text-align:right}.mk-dcol sup{font-size:9px;margin-left:1px}.mk-dis{min-height:64px}" +
  "@media(min-width:1024px){.mk-row{grid-template-columns:40px minmax(0,1fr) 104px 112px 184px}.mk-dcol{display:block}}" +
  "@media(max-width:480px){.mk-sp-l{display:none}.mk-sp-s{display:block}.mk-right{gap:6px}.mk-right .mk-pct{min-width:0}.mk-row{gap:10px}}" +
  "@media(max-width:380px){.mk-sp-s{display:none}.mk-full{display:none}}" +
  ".mk-ph{border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--mk-head);font-weight:600;flex-shrink:0}" +
  ".mk-empty{padding:24px 8px;text-align:center;color:var(--mk-grey)}" +
  ".mk-note{font-size:12px;color:var(--mk-grey);margin:18px 2px 0;line-height:1.45}" +
  ".mk-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -4px}" +
  ".mk-back{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 10px 0 4px;border:none;background:transparent;font-size:15px;font-weight:600;cursor:pointer;border-radius:2px}" +
  ".mk-icon{width:44px;height:44px;border:none;background:transparent;font-size:24px;border-radius:2px;cursor:pointer}" +
  ".mk-count{font-size:12px;color:var(--mk-grey)}" +
  ".mk-dhead{display:flex;align-items:center;gap:12px;margin:8px 0 14px}" +
  ".mk-dname{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-weight:500;font-size:clamp(28px,calc(22px + 1.6vw),40px);line-height:1.05;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".mk-dmeta{font-size:var(--fs-sm);color:var(--mk-grey);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".mk-price{font-size:clamp(36px,calc(28px + 2.2vw),56px);font-weight:600;line-height:1;letter-spacing:-.02em}" +
  ".mk-chgline{font-size:var(--fs-sm);margin-top:8px;display:flex;align-items:center;gap:8px;white-space:nowrap;flex-wrap:nowrap;overflow:hidden}" +
  ".mk-live{display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--mk-blue)}.mk-live i{width:7px;height:7px;border-radius:2px;background:var(--mk-blue)}" +
  ".mk-chart{position:relative;margin:14px 0 6px}.mk-chart-start{position:absolute;right:0;top:-2px;font-size:11px;color:var(--mk-grey)}" +
  ".mk-axis{display:flex;justify-content:space-between;font-size:11.5px;color:var(--mk-grey);margin-top:4px}" +
  ".mk-ranges{display:flex;border:1px solid var(--mk-fieldb);border-radius:2px;padding:2px;margin-top:8px}" +
  ".mk-ranges button{flex:1;min-height:40px;border:none;background:transparent;border-radius:2px;font-size:13px;font-weight:600;cursor:pointer;color:var(--mk-grey)}" +
  ".mk-ranges button.on{background:var(--mk-ink);color:var(--mk-paper)}" +
  ".mk-chips{display:flex;gap:16px;margin-top:12px;font-size:var(--fs-sm);color:var(--mk-grey);white-space:nowrap}.mk-chips span{display:inline-flex;gap:6px;align-items:baseline}" +
  ".mk-small{font-size:var(--fs-sm);color:var(--mk-grey);line-height:1.45;margin:6px 0 0}" +
  ".mk-sec{border-top:1px solid var(--mk-stone);margin-top:22px;padding-top:18px}" +
  ".mk-h3{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-weight:500;font-size:var(--fs-h3);margin:0 0 4px;line-height:1.1}" +
  ".mk-intro{font-size:var(--fs-sm);color:var(--mk-grey);margin:0 0 10px;line-height:1.45}" +
  ".mk-body{font-size:var(--fs-body);line-height:1.55;margin:0}" +
  ".mk-news{display:flex;flex-direction:column}" +
  ".mk-newsrow{display:flex;flex-direction:column;gap:3px;padding:12px 0;border-bottom:1px solid var(--mk-stone);text-decoration:none;color:inherit}.mk-newsrow:last-child{border-bottom:none}" +
  ".mk-newsmeta{font-size:12px;color:var(--mk-grey)}.mk-newstitle{font-size:var(--fs-body);font-weight:600;line-height:1.35}" +
  ".mk-link{font-size:var(--fs-sm);color:var(--mk-blue);text-decoration:underline;text-underline-offset:2px}" +
  ".mk-kf{display:flex;flex-direction:column}.mk-kfrow{padding:14px 0;border-bottom:1px solid var(--mk-stone)}.mk-kfrow:last-child{border-bottom:none}" +
  ".mk-kfh{display:flex;align-items:center;gap:4px;font-size:var(--fs-sm);font-weight:600}" +
  ".mk-q{width:44px;height:44px;margin:-12px -10px -12px -8px;border:none;background:transparent;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;position:relative}" +
  ".mk-q::before{content:'';position:absolute;width:18px;height:18px;border:1px solid var(--mk-fieldb);border-radius:2px}" +
  ".mk-helptx{font-size:var(--fs-sm);line-height:1.45;margin-top:8px;padding-left:10px;border-left:2px solid var(--mk-blue)}" +
  ".mk-kfvals{display:flex;gap:clamp(14px,4vw,32px);margin:8px 0 2px;white-space:nowrap}.mk-kfvals span{display:flex;flex-direction:column;gap:2px}.mk-kfvals small{font-size:12px;color:var(--mk-grey)}" +
  ".mk-pctb{font-size:clamp(16px,calc(14px + .5vw),20px)}" +
  ".mk-kfbig{margin:6px 0 4px;font-size:var(--fs-sm);color:var(--mk-grey)}.mk-kfbig b{font-size:clamp(20px,calc(17px + .7vw),26px);color:var(--mk-ink);font-weight:600}" +
  ".mk-bar{position:relative;height:6px;border-radius:999px;background:var(--mk-head);margin:8px 0 2px}.mk-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:var(--mk-blue)}" +
  ".mk-bar em{position:absolute;top:-3px;width:1px;height:12px;background:var(--mk-ink)}" +
  ".mk-marks{position:relative;height:16px;font-size:11px;color:var(--mk-grey)}.mk-marks span{position:absolute;transform:translateX(-50%);white-space:nowrap}" +
  ".mk-dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:14px 0 0;font-size:var(--fs-sm)}.mk-dl dt{color:var(--mk-grey)}.mk-dl dd{margin:0}" +
  ".mk-compose{border:1px solid var(--mk-fieldb);border-radius:2px;padding:12px;font-size:var(--fs-sm);color:var(--mk-grey);min-height:48px}" +
  ".mk-discbar{display:flex;justify-content:space-between;align-items:center;margin:10px 0 4px;gap:8px;white-space:nowrap}" +
  ".mk-pill{display:inline-flex;align-items:center;border:1px solid var(--mk-fieldb);border-radius:2px;padding:2px 10px;font-size:12px}" +
  ".mk-seg{display:inline-flex;gap:2px;font-size:12px}.mk-seg b,.mk-seg span{padding:4px 10px;border-radius:2px}.mk-seg b{background:var(--mk-ink);color:var(--mk-paper);font-weight:600}" +
  ".mk-post{padding:12px 0;border-bottom:1px solid var(--mk-stone)}.mk-postmeta{display:flex;align-items:center;gap:8px;font-size:var(--fs-sm);margin-bottom:6px;flex-wrap:wrap}" +
  ".mk-hit{width:100%;display:flex;align-items:center;gap:10px;min-height:48px;border:none;border-bottom:1px solid var(--mk-stone);background:transparent;cursor:pointer;text-align:left}" +
  ".mk-cta{position:sticky;bottom:0;display:flex;gap:8px;padding:12px 0 calc(12px + env(safe-area-inset-bottom));margin-top:20px;background:var(--mk-paper);border-top:1px solid var(--mk-stone)}" +
  ".mk-btn{flex:1;min-height:48px;border-radius:2px;border:1px solid var(--mk-fieldb);background:transparent;font-size:15px;font-weight:600;cursor:pointer}" +
  ".mk-primary{background:#2b4c8c;border-color:#2b4c8c;color:#fff !important}" +
  "@media(min-width:820px){.mk{padding:20px 24px 48px}.mk-detail{max-width:720px;margin:0 auto}.mk-row{padding:12px 8px}}";

function AssetEmbed({ ticker, label, tickers, onBack }: { ticker: string; label: string; tickers: string[]; onBack: () => void }) {
  const theme = useGrokTheme();
  const dark = theme.kind === "dark";
  const upC = dark ? "#8fb0f0" : "#2b4c8c";
  const downC = dark ? "#e8c766" : "#8a6100";
  const list = tickers.map((t) => ASSETS.find((x) => x.t === t)).filter((x): x is Asset => !!x);
  const [cur, setCur] = useState<string>(ticker);
  const a = list.find((x) => x.t === cur) || list[0];
  useEffect(() => { window.scrollTo(0, 0); }, [cur]);
  if (!a) return null;
  return (
    <div className={"mk" + (dark ? " mk-dark" : "")} style={{ ["--mk-up" as string]: upC, ["--mk-down" as string]: downC, padding: 0, background: "transparent" } as Record<string, string>}>
      <style>{CSS}</style>
      <Detail key={a.s} a={a} onBack={onBack} onGo={(sv: string) => { const n = list.find((x) => x.s === sv); if (n) setCur(n.t); }} upC={upC} downC={downC} ctx={{ label, list }} />
    </div>
  );
}
const hasAsset = (t: string) => ASSETS.some((x) => x.t === t);

return Object.assign(App, { Embed: AssetEmbed, has: hasAsset });
})();

// ===== LeaderboardView (unchanged source, wrapped in its own scope) =====
const LeaderboardView = (() => {

type Period = "24h" | "7d" | "1m" | "3m";
type Demo = "data" | "loading" | "empty" | "error";
interface Row { rank: number; name: string; tvl: string; d1: number | null; d7: number | null; d30: number | null; bg: string; img: string; }

const ROWS: Row[] = [{"rank":1,"name":"Prorookie","tvl":"$104.35","d1":-3.45,"d7":0.13,"d30":10.96,"bg":"rgb(20, 20, 20)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtcm91bmQtM2RiMjRmMmYiPjxtYXNrIGlkPSJzaWRlc1JvdW5kLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48ZWxsaXBzZSBjeD0iMTQ0IiBjeT0iMzguNSIgcng9IjE4IiByeT0iMjIuNSIgZmlsbD0id2hpdGUiLz48ZWxsaXBzZSBjeD0iMTgiIGN5PSIyMi41IiByeD0iMTgiIHJ5PSIyMi41IiB0cmFuc2Zvcm09Im1hdHJpeCgtMSAwIDAgMSA0MiAxNikiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjc2lkZXNSb3VuZC1hKSI+PHBhdGggZD0iTS02IDBoMTgwdjc2SC02eiIgZmlsbD0iIzE0OTlkYSIvPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PHBhdGggZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjIiIGQ9Ik0xNCAwaDE0MHY3NkgxNHoiLz48L2c+PC9nPjxmaWx0ZXIgaWQ9InRvcEdsb3dpbmdCdWxiMDItYSIgeD0iMTQiIHk9IjUuNTkiIHdpZHRoPSI1NiIgaGVpZ2h0PSI0NyIgZmlsdGVyVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBjb2xvci1pbnRlcnBvbGF0aW9uLWZpbHRlcnM9InNSR0IiPjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0icjAiLz48ZmVDb2xvck1hdHJpeCBpbj0iU291cmNlQWxwaGEiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0icjEiLz48ZmVPZmZzZXQvPjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjQiLz48ZmVDb2xvck1hdHJpeCB2YWx1ZXM9IjAgMCAwIDAgMSAwIDAgMCAwIDEgMCAwIDAgMCAxIDAgMCAwIDAuNSAwIi8+PGZlQmxlbmQgaW4yPSJyMCIgcmVzdWx0PSJyMiIvPjxmZUJsZW5kIGluPSJTb3VyY2VHcmFwaGljIiBpbjI9InIyIiByZXN1bHQ9InIzIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDEyNyAwIiByZXN1bHQ9InIxIi8+PGZlT2Zmc2V0Lz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIyIi8+PGZlQ29tcG9zaXRlIGluMj0icjEiIG9wZXJhdG9yPSJhcml0aG1ldGljIiBrMj0iLTEiIGszPSIxIi8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPSIwIDAgMCAwIDEgMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIGluMj0icjMiIHJlc3VsdD0icjQiLz48L2ZpbHRlcj48ZyBpZD0idG9wLWdsb3dpbmdCdWxiMDItM2RiMjRmMmYiPjxnIGZpbHRlcj0idXJsKCN0b3BHbG93aW5nQnVsYjAyLWEpIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTIyIDMzLjZhMjAgMjAgMCAxIDEgNDAgMHYxMUgyMnoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PC9nPjxlbGxpcHNlIGN4PSI0MiIgY3k9IjMwLjU5IiByeD0iNCIgcnk9IjYiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PHBhdGggZD0iTTQyIDE2LjFjNC45MyAwIDkuMzcgMi4xMiAxMi40NCA1LjUxbTIuNDMgMy41cTEuMDUgMS45OCAxLjUzIDQuMjMiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHJlY3QgeD0iMTIiIHk9IjM2LjU5IiB3aWR0aD0iNjAiIGhlaWdodD0iMTYiIHJ4PSIxIiBmaWxsPSIjNDg0OTRCIi8+PC9nPjxnIGlkPSJoZWFkLXNxdWFyZTAzLTNkYjI0ZjJmIj48bWFzayBpZD0iaGVhZFNxdWFyZTAzLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTAgMThBMTggMTggMCAwIDEgMTggMGg5NGExOCAxOCAwIDAgMSAxOCAxOHYyNy4xNWE0MCA0MCAwIDAgMS0yLjI4IDEzLjMxTDExMC4yNCAxMDhhMTggMTggMCAwIDEtMTYuOTggMTJIMzYuNzRhMTggMTggMCAwIDEtMTYuOTgtMTJMMi4yOCA1OC40NUE0MCA0MCAwIDAgMSAwIDQ1LjE1eiIgZmlsbD0id2hpdGUiLz48L21hc2s+PGcgbWFzaz0idXJsKCNoZWFkU3F1YXJlMDMtYSkiPjxwYXRoIGQ9Ik0tMi0yaDEzNHYxMjRILTJ6IiBmaWxsPSIjMTQ5OWRhIi8+PC9nPjwvZz48ZyBpZD0ibW91dGgtc3F1YXJlMDEtM2RiMjRmMmYiPjxyZWN0IHg9IjIwIiB5PSIyIiB3aWR0aD0iMjciIGhlaWdodD0iOCIgcng9IjQiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PC9nPjxnIGlkPSJleWVzLXJvdW5kRnJhbWUwMi0zZGIyNGYyZiI+PHJlY3QgeT0iMTEiIHdpZHRoPSIxMDQiIGhlaWdodD0iMzQiIHJ4PSIxNyIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48Y2lyY2xlIGN4PSIyOSIgY3k9IjI4IiByPSIxMyIgZmlsbD0iI0YxRUVEQSIvPjxjaXJjbGUgY3g9Ijc1IiBjeT0iMjgiIHI9IjEzIiBmaWxsPSIjRjFFRURBIi8+PHJlY3QgeD0iMjQiIHk9IjIzIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHJ4PSIyIiBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuOCIvPjxyZWN0IHg9IjcwIiB5PSIyMyIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiByeD0iMiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48L2c+PGNsaXBQYXRoIGlkPSJjbGlwLTNkYjI0ZjJmIj48cmVjdCB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgcng9IjAiIHJ5PSIwIi8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAtM2RiMjRmMmYpIj48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYgNjYpIiBocmVmPSIjc2lkZXMtcm91bmQtM2RiMjRmMmYiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJzaWRlcyIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDkgLS42KSIgaHJlZj0iI3RvcC1nbG93aW5nQnVsYjAyLTNkYjI0ZjJmIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0idG9wIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNSA0NCkiIGhyZWY9IiNoZWFkLXNxdWFyZTAzLTNkYjI0ZjJmIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0iaGVhZCIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTYgMTI4KSIgaHJlZj0iI21vdXRoLXNxdWFyZTAxLTNkYjI0ZjJmIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0ibW91dGgiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDM4IDc2KSIgaHJlZj0iI2V5ZXMtcm91bmRGcmFtZTAyLTNkYjI0ZjJmIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0iZXllcyIvPjwvZz48L3N2Zz4="},{"rank":2,"name":"El Tridente","tvl":"$499.64","d1":-4.96,"d7":0.16,"d30":19.55,"bg":"rgb(111, 135, 184)","img":"data:image/webp;base64,UklGRgoEAABXRUJQVlA4IP4DAABwFwCdASpwAHAAPm0ylkckIyIhJfOcAIANiWkA1yiqXxn2Ef0r7N7Yj9ZfxX9R/D7lX2rt13kA8JfdW6gV1fxg1AD83+fd/y/3r0JfRHoy9ZE0igkdobTU85qbLJ8OZBafZ/MhasKmLAIUTM8uJwjonlsg7+viHbUvE5c7GHUfllpZcycSRvqp/JDi1PsvwIOcyc+mii1gIjcPq2wseFhk3u71EBFI2GHm89S+OBoqhAQFnZNdCy+dbyFDcUR05O4d5pAAAP78Sh7mPsz0JSyDIlon5Xibj17agctmL5wVyYmI9OAHtBItxacETZ6ynpUzh/3FfPRMMIALVSulEj/7Hhdrwn+RS/R32POoTR/K2xq1D+N/mv5z0lhzd+To+WKBFvGOYAa1u4sud/SqVfIk7CJtDaxPfhL43rKpQMAftj8y/JNifyNL+o13+W5j1xbM6zZj73PHTaBHHX4m826bofMe6YsV19ZB/yv1ujIUHJxmTa7w5fVwAL1U2Laa+zNZwyVtwf51JGziEvGCB2bsPO0RpZUx0S7E7hvRZeFF5Sw5cS5Uw5x8I80PSYgTJ4LIb893Dvgea+gElOMq+/63Trmv5Wa/J1th1SaH3emxBTtxATloOHVd9NB/I9ieBF/DUkC8I5M+9RZe2p5uv364e8z/QjsxAapgbesRAQXRjmMgcAkcfSR/47MxdHZsjssyRhBCjLk8EDj1iAJPtxmxS1fsS778M1ErR7lb6r8LKIk/Y34UlGR2Dn1fEWoLI0h4Z7AVklXlsRngnxD+PFLKtkd/sY7xul7E7KIB1tr34RkAQnqpB7umOhRnS8webqZGeOQa8i5XMwz9Rqzmx+CNxx/5F0Wv1edx6shuUMCWrZF4X4+gpVKqQIsJA+HrofMl/Pd8brLwXVQyKpg+q2W5OdPzu5COTSacl/yZ4GQ1Lfps/T00T1PK5f+7UV2PfXOcbYLkl2rPecAY8kJ6RxFJImKDF9Y0ZtmMv/4JVKPj96yIFmeiucn4sfp/Q9ngftL8uEvXvVNMCcC2Jyu6TGPtLfTBYw/7vvukQOrEfa3bNjJZI2OG1xOrnr8IJus87iLrx/Ta1ZbTiySu+ktj0Me1RW/eql8mPWuj3ueWCq+ropQwOTWr177cRUFxQc06f7WG/V0lmHsdk8HX6ls4ZUnsT32z2zb1sebxOA3cVRFt5YzqvUp6dEqCKHpKhF6ExkV8L24ktlBewGz5CFuaSKIh/nBu5hs2Mpo+ua1yqQ0HNdbWodk526zDego7Pvx/yH5frTIas3ExAmd763JL+CSXvpEoRvPRlE7W0+3V11+5AExNTqi2BT5An/INAYsfPYWOP4m1+gN5kDEvLYAAAA=="},{"rank":3,"name":"Merja","tvl":"$110.68","d1":-4.42,"d7":-1.77,"d30":-5.38,"bg":"rgb(20, 20, 20)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtc3F1YXJlLTYzZmUxY2ExIj48bWFzayBpZD0ic2lkZXNTcXVhcmUtYSIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiPjxyZWN0IHg9IjgiIHk9IjE2IiB3aWR0aD0iMzYiIGhlaWdodD0iNDQiIHJ4PSI5IiBmaWxsPSJ3aGl0ZSIvPjxyZWN0IHg9IjEyNCIgeT0iMTYiIHdpZHRoPSIzNiIgaGVpZ2h0PSI0NCIgcng9IjkiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjc2lkZXNTcXVhcmUtYSkiPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IiMxNTlmYmYiLz48cGF0aCBkPSJNLTYgMGgxODB2NzZILTZ6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjxwYXRoIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4xIiBkPSJNLTYgMzhoMTgwdjM4SC02eiIvPjwvZz48L2c+PGcgaWQ9InRvcC1weXJhbWlkLTYzZmUxY2ExIj48bWFzayBpZD0idG9wUHlyYW1pZC1hIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Im00MiA4LjYgMzIgNDRIMTB6IiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI3RvcFB5cmFtaWQtYSkiPjxwYXRoIGQ9Ik0tOCAuNkg5MnY1MkgtOHoiIGZpbGw9IiMxNTlmYmYiLz48cGF0aCBkPSJNLTggLjZIOTJ2NTJILTh6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjxwYXRoIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii44IiBkPSJNNDIgNC41OWgzMHY0OEg0MnoiLz48L2c+PC9nPjxnIGlkPSJoZWFkLXNxdWFyZTA0LTYzZmUxY2ExIj48bWFzayBpZD0iaGVhZFNxdWFyZTA0LWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTAgMTAyVjY4Ljg1YTQwIDQwIDAgMCAxIDIuMjgtMTMuMzFMMTkuNzYgMTJBMTggMTggMCAwIDEgMzYuNzQgMGg1Ni41MmExOCAxOCAwIDAgMSAxNi45OCAxMmwxNy40OCA0My41NGE0MCA0MCAwIDAgMSAyLjI4IDEzLjNWMTAyYTE4IDE4IDAgMCAxLTE4IDE4SDE4YTE4IDE4IDAgMCAxLTE4LTE4IiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI2hlYWRTcXVhcmUwNC1hKSI+PHBhdGggZD0iTS0yLTJoMTM0djEyNEgtMnoiIGZpbGw9IiMxNTlmYmYiLz48L2c+PC9nPjxnIGlkPSJtb3V0aC1zbWlsZTAxLTYzZmUxY2ExIj48cGF0aCBkPSJNMjMuMDUgNC40NGEyIDIgMCAxIDEgMy45LS44OEMyNy43MiA2Ljk2IDMwLjQgOSAzNCA5czYuMjgtMi4wNCA3LjA1LTUuNDRhMiAyIDAgMSAxIDMuOS44OEM0My43NSA5LjcgMzkuNDMgMTMgMzQgMTNzLTkuNzYtMy4zLTEwLjk1LTguNTYiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PC9nPjxnIGlkPSJleWVzLWdsb3ctNjNmZTFjYTEiPjxjaXJjbGUgY3g9IjIxIiBjeT0iMzAiIHI9IjE1IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMSIvPjxjaXJjbGUgY3g9IjgzIiBjeT0iMzAiIHI9IjE1IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMSIvPjxjaXJjbGUgY3g9IjIxIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMSIvPjxjaXJjbGUgY3g9IjgzIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMSIvPjxjaXJjbGUgY3g9IjIxIiBjeT0iMzAiIHI9IjYiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PGNpcmNsZSBjeD0iODMiIGN5PSIzMCIgcj0iNiIgZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjgiLz48Y2lyY2xlIGN4PSIyMSIgY3k9IjMwIiByPSIzIiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuOCIvPjxjaXJjbGUgY3g9IjgzIiBjeT0iMzAiIHI9IjMiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PC9nPjxjbGlwUGF0aCBpZD0iY2xpcC02M2ZlMWNhMSI+PHJlY3Qgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHJ4PSIwIiByeT0iMCIvPjwvY2xpcFBhdGg+PC9kZWZzPjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLTYzZmUxY2ExKSI+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2IDY2KSIgaHJlZj0iI3NpZGVzLXNxdWFyZS02M2ZlMWNhMSIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9InNpZGVzIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0OSAtLjYpIiBocmVmPSIjdG9wLXB5cmFtaWQtNjNmZTFjYTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0b3AiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1IDQ0KSIgaHJlZj0iI2hlYWQtc3F1YXJlMDQtNjNmZTFjYTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJoZWFkIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NiAxMjgpIiBocmVmPSIjbW91dGgtc21pbGUwMS02M2ZlMWNhMSIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9Im1vdXRoIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzOCA3NikiIGhyZWY9IiNleWVzLWdsb3ctNjNmZTFjYTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJleWVzIi8+PC9nPjwvc3ZnPg=="},{"rank":4,"name":"Patrick","tvl":"$8,813.08","d1":-4.19,"d7":0.12,"d30":-4.11,"bg":"rgb(43, 76, 140)","img":"data:image/webp;base64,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"},{"rank":5,"name":"IAPEIN","tvl":"$36.51","d1":-3.41,"d7":-2.12,"d30":8.48,"bg":"rgb(138, 97, 0)","img":"data:image/webp;base64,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"},{"rank":6,"name":"Randolph","tvl":"$34.74","d1":-1.93,"d7":3.38,"d30":12.02,"bg":"rgb(107, 103, 95)","img":"data:image/webp;base64,UklGRtYBAABXRUJQVlA4IMoBAACQDQCdASpwAHAAPm02mEgkIyKhJ9QIqIANiWkACB0VLfTsmBKge5xO0aK4Mi1lP+CsKyZUl3QOYPgnSfLL2OOL9tY7X1QwRolc+asoKiKjWX9/tFFfGcplbZ6wOD+EOgrSa55A4NX37mGWqg3WE4rrEglivAAA/vrMgAEpbILLEI8BydYj9+0WZDAMwyU0mieXBOi6uRCDjTL0p+ilCHh5/M3/hqp5oxdH10Twa4BW0shnKX0ZRyeG7yGhz8NWjX6fGuXoZLN4olq9mW9msMrxbMrYlm9o7cssPNUQAi/tATbD5xrCsMRvBDh3hR6uYr9wxLKBqtbFx7sdWOaeJZC+wO20OA/v9V1pvcBH+OTXnO1oNs0qApEq+yptNVSC0efnWabZR1xxlcmUQH86/NOzgvKwqhAyeckrSTn9L2rfdbEBbYhdfILp6JoODMTPwG4iiNO+KibCO504KlbWaF8t6YAbJ2+ls8490zB1Cn2Y/foCwOegx/DPDAQRBtHcX7Bzlh/Yjm9HedaDkObv+jur6xCMmqLxvvJzInk7TxksuztIpjA4cZAhM+a8/3s+Kc6p8Fhb4jPbecYSwWj2ouuOjHPTcB5RAAAAAA=="},{"rank":7,"name":"Dies das","tvl":"$4.94","d1":-1.87,"d7":4.21,"d30":13.28,"bg":"rgb(201, 164, 74)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtc3F1YXJlQXNzeW1ldHJpYy1lMTJhNGU3YyI+PG1hc2sgaWQ9InNpZGVzU3F1YXJlQXNzeW1ldHJpYy1hIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSI+PHJlY3QgeD0iNCIgeT0iMzEiIHdpZHRoPSIzNiIgaGVpZ2h0PSIzMCIgcng9IjQiIGZpbGw9IndoaXRlIi8+PHJlY3QgeD0iMTQiIHk9IjE1IiB3aWR0aD0iMjYiIGhlaWdodD0iMzAiIHJ4PSI0IiBmaWxsPSJ3aGl0ZSIvPjxyZWN0IHg9IjEzMyIgeT0iMjMiIHdpZHRoPSIzNiIgaGVpZ2h0PSIzMCIgcng9IjQiIGZpbGw9IndoaXRlIi8+PHJlY3QgeD0iMTI4IiB5PSI4IiB3aWR0aD0iMzYiIGhlaWdodD0iNjAiIHJ4PSI0IiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI3NpZGVzU3F1YXJlQXNzeW1ldHJpYy1hKSI+PHBhdGggZD0iTS02IDBoMTgwdjc2SC02eiIgZmlsbD0iI2RlNjgxMSIvPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PHBhdGggZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjEiIGQ9Ik0tNiA0N2gxODB2MjlILTZ6Ii8+PGNpcmNsZSBjeD0iMTU1IiBjeT0iMjAiIHI9IjUiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PGNpcmNsZSBjeD0iMTU1IiBjeT0iMzYiIHI9IjUiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PC9nPjwvZz48ZmlsdGVyIGlkPSJ0b3BHbG93aW5nQnVsYjAyLWEiIHg9IjE0IiB5PSI1LjU5IiB3aWR0aD0iNTYiIGhlaWdodD0iNDciIGZpbHRlclVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVGbG9vZCBmbG9vZC1vcGFjaXR5PSIwIiByZXN1bHQ9InIwIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDEyNyAwIiByZXN1bHQ9InIxIi8+PGZlT2Zmc2V0Lz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSI0Ii8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPSIwIDAgMCAwIDEgMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIGluMj0icjAiIHJlc3VsdD0icjIiLz48ZmVCbGVuZCBpbj0iU291cmNlR3JhcGhpYyIgaW4yPSJyMiIgcmVzdWx0PSJyMyIvPjxmZUNvbG9yTWF0cml4IGluPSJTb3VyY2VBbHBoYSIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJyMSIvPjxmZU9mZnNldC8+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMiIvPjxmZUNvbXBvc2l0ZSBpbjI9InIxIiBvcGVyYXRvcj0iYXJpdGhtZXRpYyIgazI9Ii0xIiBrMz0iMSIvPjxmZUNvbG9yTWF0cml4IHZhbHVlcz0iMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwIDEgMCAwIDAgMC41IDAiLz48ZmVCbGVuZCBpbjI9InIzIiByZXN1bHQ9InI0Ii8+PC9maWx0ZXI+PGcgaWQ9InRvcC1nbG93aW5nQnVsYjAyLWUxMmE0ZTdjIj48ZyBmaWx0ZXI9InVybCgjdG9wR2xvd2luZ0J1bGIwMi1hKSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yMiAzMy42YTIwIDIwIDAgMSAxIDQwIDB2MTFIMjJ6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjwvZz48ZWxsaXBzZSBjeD0iNDIiIGN5PSIzMC41OSIgcng9IjQiIHJ5PSI2IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuNiIvPjxwYXRoIGQ9Ik00MiAxNi4xYzQuOTMgMCA5LjM3IDIuMTIgMTIuNDQgNS41MW0yLjQzIDMuNXExLjA1IDEuOTggMS41MyA0LjIzIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxyZWN0IHg9IjEyIiB5PSIzNi41OSIgd2lkdGg9IjYwIiBoZWlnaHQ9IjE2IiByeD0iMSIgZmlsbD0iIzQ4NDk0QiIvPjwvZz48ZyBpZD0idGV4dHVyZS1kb3RzLWUxMmE0ZTdjIj48cGF0aCBkPSJNNTEuNCAxMjMuOGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTMuMS0uMTdhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEzIDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0yMC02YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0yNCAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tNDktLjE0YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTI1LjIgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zMWEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuM2EyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTUxLjQgNzMuM2EyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTU3LjcgNjdhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTE1NCA2Mi44YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0xOC45LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTI1LjIgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTE4LjktNi4zMmEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjNhMi4xIDIuMSAwIDEgMSAwIDQuMTkgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjNhMi4xIDIuMSAwIDEgMSAwIDQuMTkgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjMyYTIuMSAyLjEgMCAxIDEgMCA0LjIzIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTE0Ny43IDZhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4xIi8+PC9nPjxnIGlkPSJoZWFkLXNxdWFyZTA0LWUxMmE0ZTdjIj48bWFzayBpZD0iaGVhZFNxdWFyZTA0LWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTAgMTAyVjY4Ljg1YTQwIDQwIDAgMCAxIDIuMjgtMTMuMzFMMTkuNzYgMTJBMTggMTggMCAwIDEgMzYuNzQgMGg1Ni41MmExOCAxOCAwIDAgMSAxNi45OCAxMmwxNy40OCA0My41NGE0MCA0MCAwIDAgMSAyLjI4IDEzLjNWMTAyYTE4IDE4IDAgMCAxLTE4IDE4SDE4YTE4IDE4IDAgMCAxLTE4LTE4IiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI2hlYWRTcXVhcmUwNC1hKSI+PHBhdGggZD0iTS0yLTJoMTM0djEyNEgtMnoiIGZpbGw9IiNkZTY4MTEiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKC00NCAtNykiIGhyZWY9IiN0ZXh0dXJlLWRvdHMtZTEyYTRlN2MiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0ZXh0dXJlIi8+PC9nPjwvZz48ZyBpZD0ibW91dGgtc21pbGUwMS1lMTJhNGU3YyI+PHBhdGggZD0iTTIzLjA1IDQuNDRhMiAyIDAgMSAxIDMuOS0uODhDMjcuNzIgNi45NiAzMC40IDkgMzQgOXM2LjI4LTIuMDQgNy4wNS01LjQ0YTIgMiAwIDEgMSAzLjkuODhDNDMuNzUgOS43IDM5LjQzIDEzIDM0IDEzcy05Ljc2LTMuMy0xMC45NS04LjU2IiBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuNiIvPjwvZz48ZyBpZD0iZXllcy1idWxnaW5nLWUxMmE0ZTdjIj48Y2lyY2xlIGN4PSIyOCIgY3k9IjI0IiByPSIxOCIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjIiLz48Y2lyY2xlIGN4PSI3NCIgY3k9IjI0IiByPSIxOCIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjIiLz48Y2lyY2xlIGN4PSIyOCIgY3k9IjI0IiByPSIxNSIgZmlsbD0iI0YxRUVEQSIvPjxjaXJjbGUgY3g9Ijc0IiBjeT0iMjQiIHI9IjE1IiBmaWxsPSIjRjFFRURBIi8+PHJlY3QgeD0iMjYiIHk9IjE1IiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHJ4PSIyIiBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuOCIvPjxyZWN0IHg9Ijc0IiB5PSIxNSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiByeD0iMiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48L2c+PGNsaXBQYXRoIGlkPSJjbGlwLWUxMmE0ZTdjIj48cmVjdCB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgcng9IjAiIHJ5PSIwIi8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAtZTEyYTRlN2MpIj48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYgNjYpIiBocmVmPSIjc2lkZXMtc3F1YXJlQXNzeW1ldHJpYy1lMTJhNGU3YyIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9InNpZGVzIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0OSAtLjYpIiBocmVmPSIjdG9wLWdsb3dpbmdCdWxiMDItZTEyYTRlN2MiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0b3AiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1IDQ0KSIgaHJlZj0iI2hlYWQtc3F1YXJlMDQtZTEyYTRlN2MiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJoZWFkIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NiAxMjgpIiBocmVmPSIjbW91dGgtc21pbGUwMS1lMTJhNGU3YyIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9Im1vdXRoIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzOCA3NikiIGhyZWY9IiNleWVzLWJ1bGdpbmctZTEyYTRlN2MiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJleWVzIi8+PC9nPjwvc3ZnPg=="},{"rank":8,"name":"Port Olympic DeFi Boy","tvl":"$131.99","d1":-2.49,"d7":-3.93,"d30":-12.45,"bg":"rgb(111, 135, 184)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtcm91bmQtMmZhMzFmMzIiPjxtYXNrIGlkPSJzaWRlc1JvdW5kLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48ZWxsaXBzZSBjeD0iMTQ0IiBjeT0iMzguNSIgcng9IjE4IiByeT0iMjIuNSIgZmlsbD0id2hpdGUiLz48ZWxsaXBzZSBjeD0iMTgiIGN5PSIyMi41IiByeD0iMTgiIHJ5PSIyMi41IiB0cmFuc2Zvcm09Im1hdHJpeCgtMSAwIDAgMSA0MiAxNikiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjc2lkZXNSb3VuZC1hKSI+PHBhdGggZD0iTS02IDBoMTgwdjc2SC02eiIgZmlsbD0iIzhmOGY4ZiIvPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PHBhdGggZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjIiIGQ9Ik0xNCAwaDE0MHY3NkgxNHoiLz48L2c+PC9nPjxnIGlkPSJ0b3AtaG9ybnMtMmZhMzFmMzIiPjxtYXNrIGlkPSJ0b3BIb3Jucy1hIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0wIDQwLjU5aDI2djEySDB6bTg0IC4wMUg1OHYxMmgyNnoiLz48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTguNTIgMTQuMzRjMCA3Ljg0IDUuMzkgMjAuNyAxMy43MiAyNy4wM0gzLjM2Uy0uMTYgMjMuMjcgNS40MyAxNC43Yy45LTEuMzggMy4xLTEuNDIgMy4xLS4zNk03NiAxNC42Yy42NiA3LjAzLTUuNzcgMjAuNjItMTQgMjdoMTlzMy4xNC0xOC4yNy0yLTI3Yy0xLTEuNy0zLjE0LTEuNDUtMyAwIiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI3RvcEhvcm5zLWEpIj48cGF0aCBkPSJNLTggLjZIOTJ2NTJILTh6IiBmaWxsPSIjOGY4ZjhmIi8+PHBhdGggZD0iTS04IC42SDkydjUySC04eiIgZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjMiLz48cGF0aCBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuNCIgZD0iTS04IDQwLjU5SDkydjEySC04eiIvPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNNy40NiAxMy42aDE2LjF2MjdIMTIuODNjLTcuNDUtNy44Ni01LjM2LTI3LTUuMzYtMjdtNjkuMzUgMGg3Ljc1djI3SDczLjgyYzUuNzUtNy44MSAzLTI3IDMtMjciIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii40Ii8+PC9nPjwvZz48ZyBpZD0idGV4dHVyZS1kaXJ0eTAxLTJmYTMxZjMyIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTMzLjg4IDEyOC4xYzQuMzYtMzAuNyAxMy4wNi00LjU3IDMzLjk5LTkuOTggOS4yNC0yLjQgMS43Ny0xMi44MiA4LjY3LTE3LjM1IDUuODItMy44MiAxMy43Ni0uNzQgMjAuNDMtMy4yMSA5LjYzLTMuNTcgOS41LTEwLjgyIDE4LjQ4LTExLjkgOC40OC0xLjAzIDE3LjM3IDIuMzQgMjUuOTMgMS4wOCAxNi4xNS0yLjQgOS41My0zNC4wMyAyMS42NC0zOS42MSAxMi4xLTUuNiAzMi4wNSA0LjA2IDM0LjY2IDE5Ljg3IDIuNTQgMTUuNDItMTQuNDYgNzIuNzgtMTQuNDYgNzIuNzhIMzMuODgiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik03OC45MyAxMjhjMzcuNjcgMCA0MS42LTE0Ljc1IDYwLjEzLTIxLjVzMzQuNzkgMTAuNzEgNDEuMDItNi4yNyA2LjIgMzUuOTUgNi4yIDM1Ljk1SDc4LjkzeiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjEiLz48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTQxIDEwLjg3QzUyLjczIDkuNzUgNDguOTYgMjIuOCA1My42IDIyLjhjMS44NSAwIDQuMDMtOC40NiA3LjM4LTguNDYgMi40NiAwIDIgNS41IDcuMzMgNC45MSA1LS41NCA0LjA3LTQgNi42LTQgNS40NCAwIDMuMzggMjAuMiA3LjczIDIwLjJzNS43My0xNC44IDcuNjUtMjAuNjRjMi40My03LjQgMTYuOTctMTEuNTYgNi42LTE0LjVINDAuNzEiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii40Ii8+PC9nPjxnIGlkPSJoZWFkLXNxdWFyZTAyLTJmYTMxZjMyIj48bWFzayBpZD0iaGVhZFNxdWFyZTAyLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cGF0aCBkPSJNMCAxMkExMiAxMiAwIDAgMSAxMiAwaDEwNmExMiAxMiAwIDAgMSAxMiAxMnY3MGEzOCAzOCAwIDAgMS0zOCAzOEgzOEEzOCAzOCAwIDAgMSAwIDgyeiIgZmlsbD0id2hpdGUiLz48L21hc2s+PGcgbWFzaz0idXJsKCNoZWFkU3F1YXJlMDItYSkiPjxwYXRoIGQ9Ik0tMi0yaDEzNHYxMjRILTJ6IiBmaWxsPSIjOGY4ZjhmIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtNDQgLTcpIiBocmVmPSIjdGV4dHVyZS1kaXJ0eTAxLTJmYTMxZjMyIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0idGV4dHVyZSIvPjwvZz48L2c+PGcgaWQ9Im1vdXRoLWdyaWxsMDItMmZhMzFmMzIiPjxyZWN0IHg9IjI0IiB5PSI2IiB3aWR0aD0iNiIgaGVpZ2h0PSIxNCIgcng9IjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PHJlY3QgeD0iMTAiIHk9IjYiIHdpZHRoPSI2IiBoZWlnaHQ9IjE0IiByeD0iMiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjYiLz48cmVjdCB4PSIzOCIgeT0iNiIgd2lkdGg9IjYiIGhlaWdodD0iMTQiIHJ4PSIyIiBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuNiIvPjxyZWN0IHg9IjUyIiB5PSI2IiB3aWR0aD0iNiIgaGVpZ2h0PSIxNCIgcng9IjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii42Ii8+PC9nPjxnIGlkPSJleWVzLWRpenp5LTJmYTMxZjMyIj48cGF0aCBkPSJNMzAuNSAxNS4zYy40LS40IDEuMS0uNCAxLjYgMGwxLjYgMS42Yy40LjQuNCAxLjEgMCAxLjZMMjguMiAyNGw1LjUgNS41Yy40LjQuNCAxLjEgMCAxLjZsLTEuNiAxLjZjLS40LjQtMS4xLjQtMS42IDBMMjUgMjcuMmwtNS41IDUuNWMtLjQuNC0xLjEuNC0xLjYgMGwtMS42LTEuNmMtLjQtLjQtLjQtMS4xIDAtMS42bDUuNS01LjUtNS41LTUuNWMtLjQtLjUtLjQtMS4yIDAtMS42bDEuNi0xLjZjLjQtLjQgMS4xLS40IDEuNiAwbDUuNSA1LjV6bTU0IDBjLjQtLjQgMS4xLS40IDEuNiAwbDEuNiAxLjZjLjQuNC40IDEuMSAwIDEuNkw4Mi4yIDI0bDUuNSA1LjVjLjQuNC40IDEuMSAwIDEuNmwtMS42IDEuNmMtLjQuNC0xLjEuNC0xLjYgMEw3OSAyNy4ybC01LjUgNS41Yy0uNC40LTEuMS40LTEuNiAwbC0xLjYtMS42Yy0uNC0uNC0uNC0xLjEgMC0xLjZsNS41LTUuNS01LjUtNS41Yy0uNC0uNS0uNC0xLjIgMC0xLjZsMS42LTEuNmMuNC0uNCAxLjEtLjQgMS42IDBsNS41IDUuNXoiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PC9nPjxjbGlwUGF0aCBpZD0iY2xpcC0yZmEzMWYzMiI+PHJlY3Qgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHJ4PSIwIiByeT0iMCIvPjwvY2xpcFBhdGg+PC9kZWZzPjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLTJmYTMxZjMyKSI+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2IDY2KSIgaHJlZj0iI3NpZGVzLXJvdW5kLTJmYTMxZjMyIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0ic2lkZXMiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ5IC0uNikiIGhyZWY9IiN0b3AtaG9ybnMtMmZhMzFmMzIiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0b3AiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1IDQ0KSIgaHJlZj0iI2hlYWQtc3F1YXJlMDItMmZhMzFmMzIiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJoZWFkIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NiAxMjgpIiBocmVmPSIjbW91dGgtZ3JpbGwwMi0yZmEzMWYzMiIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9Im1vdXRoIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzOCA3NikiIGhyZWY9IiNleWVzLWRpenp5LTJmYTMxZjMyIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0iZXllcyIvPjwvZz48L3N2Zz4="},{"rank":9,"name":"BerlinTrumpet","tvl":"$245.68","d1":-3.92,"d7":-5.75,"d30":-8.59,"bg":"rgb(138, 97, 0)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtc3F1YXJlLWVlNmVhYjdmIj48bWFzayBpZD0ic2lkZXNTcXVhcmUtYSIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiPjxyZWN0IHg9IjgiIHk9IjE2IiB3aWR0aD0iMzYiIGhlaWdodD0iNDQiIHJ4PSI5IiBmaWxsPSJ3aGl0ZSIvPjxyZWN0IHg9IjEyNCIgeT0iMTYiIHdpZHRoPSIzNiIgaGVpZ2h0PSI0NCIgcng9IjkiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjc2lkZXNTcXVhcmUtYSkiPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IiM4NzkxOTgiLz48cGF0aCBkPSJNLTYgMGgxODB2NzZILTZ6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjxwYXRoIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4xIiBkPSJNLTYgMzhoMTgwdjM4SC02eiIvPjwvZz48L2c+PGZpbHRlciBpZD0idG9wR2xvd2luZ0J1bGIwMS1hIiB4PSIxNiIgeT0iLjU5IiB3aWR0aD0iNTIiIGhlaWdodD0iNDgiIGZpbHRlclVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVGbG9vZCBmbG9vZC1vcGFjaXR5PSIwIiByZXN1bHQ9InIwIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDEyNyAwIiByZXN1bHQ9InIxIi8+PGZlT2Zmc2V0Lz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSI0Ii8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPSIwIDAgMCAwIDEgMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIGluMj0icjAiIHJlc3VsdD0icjIiLz48ZmVCbGVuZCBpbj0iU291cmNlR3JhcGhpYyIgaW4yPSJyMiIgcmVzdWx0PSJyMyIvPjxmZUNvbG9yTWF0cml4IGluPSJTb3VyY2VBbHBoYSIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJyMSIvPjxmZU9mZnNldC8+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMiIvPjxmZUNvbXBvc2l0ZSBpbjI9InIxIiBvcGVyYXRvcj0iYXJpdGhtZXRpYyIgazI9Ii0xIiBrMz0iMSIvPjxmZUNvbG9yTWF0cml4IHZhbHVlcz0iMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwIDEgMCAwIDAgMC41IDAiLz48ZmVCbGVuZCBpbjI9InIzIiByZXN1bHQ9InI0Ii8+PC9maWx0ZXI+PGcgaWQ9InRvcC1nbG93aW5nQnVsYjAxLWVlNmVhYjdmIj48ZyBmaWx0ZXI9InVybCgjdG9wR2xvd2luZ0J1bGIwMS1hKSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yNCAyNC42YTE2IDE2IDAgMCAxIDE2LTE2aDRhMTYgMTYgMCAwIDEgMTYgMTZ2OGE4IDggMCAwIDEtOCA4SDMyYTggOCAwIDAgMS04LTh6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjwvZz48cGF0aCBkPSJNNDEgMTIuMWM0LjkzIDAgOS4zNyAyLjEyIDEyLjQ0IDUuNTEiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTU0LjE0IDIzLjQyIDQ0IDMzLjU3djcuMDJoLTR2LTcuMTdsLTEwLTEwIDIuODMtMi44MyA5IDloLjQ4bDkuMDItOXoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PHJlY3QgeD0iMTQiIHk9IjQwLjU5IiB3aWR0aD0iNTYiIGhlaWdodD0iMTIiIHJ4PSIxIiBmaWxsPSIjNDg0OTRCIi8+PC9nPjxnIGlkPSJoZWFkLXJvdW5kMDEtZWU2ZWFiN2YiPjxtYXNrIGlkPSJoZWFkUm91bmQwMS1hIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik02NiAwYzU4LjM1IDAgNjQgNDAuNjkgNjQgNzggMCAzMy4zMi0yNS40NyA0Mi02NCA0Mi0zNy40NiAwLTY2LTguNjktNjYtNDJDMCA0MC42OSA3LjY1IDAgNjYgMCIgZmlsbD0id2hpdGUiLz48L21hc2s+PGcgbWFzaz0idXJsKCNoZWFkUm91bmQwMS1hKSI+PHBhdGggZD0iTS00LTJoMTM4djEyNEgtNHoiIGZpbGw9IiM4NzkxOTgiLz48L2c+PC9nPjxnIGlkPSJtb3V0aC1zcXVhcmUwMS1lZTZlYWI3ZiI+PHJlY3QgeD0iMjAiIHk9IjIiIHdpZHRoPSIyNyIgaGVpZ2h0PSI4IiByeD0iNCIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48L2c+PGcgaWQ9ImV5ZXMtYnVsZ2luZy1lZTZlYWI3ZiI+PGNpcmNsZSBjeD0iMjgiIGN5PSIyNCIgcj0iMTgiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PGNpcmNsZSBjeD0iNzQiIGN5PSIyNCIgcj0iMTgiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PGNpcmNsZSBjeD0iMjgiIGN5PSIyNCIgcj0iMTUiIGZpbGw9IiNGMUVFREEiLz48Y2lyY2xlIGN4PSI3NCIgY3k9IjI0IiByPSIxNSIgZmlsbD0iI0YxRUVEQSIvPjxyZWN0IHg9IjI2IiB5PSIxNSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiByeD0iMiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48cmVjdCB4PSI3NCIgeT0iMTUiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgcng9IjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PC9nPjxjbGlwUGF0aCBpZD0iY2xpcC1lZTZlYWI3ZiI+PHJlY3Qgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHJ4PSIwIiByeT0iMCIvPjwvY2xpcFBhdGg+PC9kZWZzPjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLWVlNmVhYjdmKSI+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2IDY2KSIgaHJlZj0iI3NpZGVzLXNxdWFyZS1lZTZlYWI3ZiIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9InNpZGVzIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0OSAtLjYpIiBocmVmPSIjdG9wLWdsb3dpbmdCdWxiMDEtZWU2ZWFiN2YiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0b3AiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1IDQ0KSIgaHJlZj0iI2hlYWQtcm91bmQwMS1lZTZlYWI3ZiIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9ImhlYWQiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDU2IDEyOCkiIGhyZWY9IiNtb3V0aC1zcXVhcmUwMS1lZTZlYWI3ZiIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9Im1vdXRoIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzOCA3NikiIGhyZWY9IiNleWVzLWJ1bGdpbmctZWU2ZWFiN2YiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJleWVzIi8+PC9nPjwvc3ZnPg=="},{"rank":10,"name":"Jule Jule Official","tvl":"$242.04","d1":-3.07,"d7":0.17,"d30":-6.68,"bg":"rgb(107, 103, 95)","img":"data:image/webp;base64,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"},{"rank":11,"name":"Vernon","tvl":"$66.52","d1":-1.41,"d7":-1.59,"d30":-0.96,"bg":"rgb(111, 135, 184)","img":"data:image/webp;base64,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"},{"rank":12,"name":"HuUy...U37N","tvl":"$119.83","d1":-3.17,"d7":-0.97,"d30":-0.15,"bg":"rgb(138, 97, 0)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtYW50ZW5uYTAyLWY5ZTYwNTUxIj48bWFzayBpZD0ic2lkZXNBbnRlbm5hMDItYSIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiPjxyZWN0IHg9IjQiIHk9IjI4IiB3aWR0aD0iMzYiIGhlaWdodD0iMzIiIHJ4PSI0IiBmaWxsPSJ3aGl0ZSIvPjxwYXRoIGZpbGw9IndoaXRlIiBkPSJNMTU0IDloMnYyMGgtMnoiLz48cmVjdCB4PSIxMjgiIHk9IjI4IiB3aWR0aD0iMzYiIGhlaWdodD0iMzIiIHJ4PSI0IiBmaWxsPSJ3aGl0ZSIvPjwvbWFzaz48ZyBtYXNrPSJ1cmwoI3NpZGVzQW50ZW5uYTAyLWEpIj48cGF0aCBkPSJNLTYgMGgxODB2NzZILTZ6IiBmaWxsPSIjZTI1YTc1Ii8+PHBhdGggZD0iTS02IDBoMTgwdjc2SC02eiIgZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjMiLz48cGF0aCBmaWxsPSJibGFjayIgZmlsbC1vcGFjaXR5PSIuMSIgZD0iTS02IDM4aDE4MHYzOEgtNnoiLz48L2c+PHBhdGggZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjQiIGQ9Ik0xNTQgOGgydjIwaC0yeiIvPjxjaXJjbGUgY3g9IjE1NSIgY3k9IjUiIHI9IjQiIGZpbGw9IiNFMUU2RTgiLz48Y2lyY2xlIGN4PSIxNTYiIGN5PSI0IiByPSIyIiBmaWxsPSJ3aGl0ZSIvPjwvZz48ZyBpZD0idG9wLXJhZGFyLWY5ZTYwNTUxIj48bWFzayBpZD0idG9wUmFkYXItYSIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMzUuOC43QTIwIDIwIDAgMSAwIDY0LjA4IDI5IiBmaWxsPSJ3aGl0ZSIvPjxjaXJjbGUgY3g9IjU5LjEzIiBjeT0iNS42NiIgcj0iNCIgdHJhbnNmb3JtPSJyb3RhdGUoNDUgNTkuMTMgNS42NikiIGZpbGw9IndoaXRlIi8+PHBhdGggZmlsbD0id2hpdGUiIGQ9Im01Ni4zMDcgNy4wNzcgMS40MTQgMS40MTQtMTguMzg0IDE4LjM4NS0xLjQxNS0xLjQxNHpNMzkuOTQgMjguNzFoNHYyNGgtNHoiLz48L21hc2s+PGcgbWFzaz0idXJsKCN0b3BSYWRhci1hKSI+PHBhdGggZD0iTS04IC42SDkydjUySC04eiIgZmlsbD0iI2UyNWE3NSIvPjxwYXRoIGQ9Ik0tOCAuNkg5MnY1MkgtOHoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0zNS44LjdBMjAgMjAgMCAxIDAgNjQuMDggMjkiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PGNpcmNsZSBjeD0iNTkuMTMiIGN5PSI4IiByPSI1LjY2IiB0cmFuc2Zvcm09InJvdGF0ZSg0NSA1OS4xMyA4KSIgZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjgiLz48L2c+PC9nPjxnIGlkPSJoZWFkLXNxdWFyZTAzLWY5ZTYwNTUxIj48bWFzayBpZD0iaGVhZFNxdWFyZTAzLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTAgMThBMTggMTggMCAwIDEgMTggMGg5NGExOCAxOCAwIDAgMSAxOCAxOHYyNy4xNWE0MCA0MCAwIDAgMS0yLjI4IDEzLjMxTDExMC4yNCAxMDhhMTggMTggMCAwIDEtMTYuOTggMTJIMzYuNzRhMTggMTggMCAwIDEtMTYuOTgtMTJMMi4yOCA1OC40NUE0MCA0MCAwIDAgMSAwIDQ1LjE1eiIgZmlsbD0id2hpdGUiLz48L21hc2s+PGcgbWFzaz0idXJsKCNoZWFkU3F1YXJlMDMtYSkiPjxwYXRoIGQ9Ik0tMi0yaDEzNHYxMjRILTJ6IiBmaWxsPSIjZTI1YTc1Ii8+PC9nPjwvZz48ZyBpZD0ibW91dGgtc3F1YXJlMDEtZjllNjA1NTEiPjxyZWN0IHg9IjIwIiB5PSIyIiB3aWR0aD0iMjciIGhlaWdodD0iOCIgcng9IjQiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PC9nPjxnIGlkPSJleWVzLWZyYW1lMi1mOWU2MDU1MSI+PHJlY3QgeD0iOCIgeT0iMTAiIHdpZHRoPSI4OCIgaGVpZ2h0PSIzNiIgcng9IjQiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii44Ii8+PHJlY3QgeD0iMjgiIHk9IjIxIiB3aWR0aD0iMTAiIGhlaWdodD0iMTciIHJ4PSIyIiBmaWxsPSIjNUVGMkI4Ii8+PHJlY3QgeD0iNjYiIHk9IjIxIiB3aWR0aD0iMTAiIGhlaWdodD0iMTciIHJ4PSIyIiBmaWxsPSIjNUVGMkI4Ii8+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik04MyAxMGg1TDc2IDQ2aC01eiIgZmlsbD0id2hpdGUiIGZpbGwtb3BhY2l0eT0iLjQiLz48L2c+PGNsaXBQYXRoIGlkPSJjbGlwLWY5ZTYwNTUxIj48cmVjdCB3aWR0aD0iMTgwIiBoZWlnaHQ9IjE4MCIgcng9IjAiIHJ5PSIwIi8+PC9jbGlwUGF0aD48L2RlZnM+PGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAtZjllNjA1NTEpIj48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYgNjYpIiBocmVmPSIjc2lkZXMtYW50ZW5uYTAyLWY5ZTYwNTUxIiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0ic2lkZXMiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ5IC0uNikiIGhyZWY9IiN0b3AtcmFkYXItZjllNjA1NTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJ0b3AiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1IDQ0KSIgaHJlZj0iI2hlYWQtc3F1YXJlMDMtZjllNjA1NTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJoZWFkIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NiAxMjgpIiBocmVmPSIjbW91dGgtc3F1YXJlMDEtZjllNjA1NTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJtb3V0aCIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzggNzYpIiBocmVmPSIjZXllcy1mcmFtZTItZjllNjA1NTEiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJleWVzIi8+PC9nPjwvc3ZnPg=="},{"rank":13,"name":"BlindSurvivor","tvl":"$58.14","d1":-3.82,"d7":-2.6,"d30":-13.5,"bg":"rgb(111, 135, 184)","img":"data:image/webp;base64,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"},{"rank":14,"name":"Coloseum","tvl":"$167.26","d1":-0.47,"d7":5.16,"d30":11.42,"bg":"rgb(201, 164, 74)","img":"data:image/webp;base64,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"},{"rank":15,"name":"attila","tvl":"$713.76","d1":-2.11,"d7":-0.46,"d30":-11.24,"bg":"rgb(201, 164, 74)","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxODAgMTgwIiBmaWxsPSJub25lIiBzaGFwZS1yZW5kZXJpbmc9ImF1dG8iIGFyaWEtaGlkZGVuPSJ0cnVlIj48IS0tIEdlbmVyYXRlZCBieSBEaWNlQmVhciAoaHR0cHM6Ly93d3cuZGljZWJlYXIuY29tKSAtLT48bWV0YWRhdGEgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIiB4bWxuczp4c2k9Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hLWluc3RhbmNlIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOmRjdGVybXM9Imh0dHA6Ly9wdXJsLm9yZy9kYy90ZXJtcy8iPjxyZGY6UkRGPjxyZGY6RGVzY3JpcHRpb24+PGRjOnRpdGxlPkJvdHR0czwvZGM6dGl0bGU+PGRjOmNyZWF0b3I+UGFibG8gU3RhbmxleTwvZGM6Y3JlYXRvcj48ZGM6c291cmNlIHhzaTp0eXBlPSJkY3Rlcm1zOlVSSSI+aHR0cHM6Ly9ib3R0dHMuY29tLzwvZGM6c291cmNlPjxkY3Rlcm1zOmxpY2Vuc2UgeHNpOnR5cGU9ImRjdGVybXM6VVJJIj5odHRwczovL2JvdHR0cy5jb20vPC9kY3Rlcm1zOmxpY2Vuc2U+PGRjOnJpZ2h0cz5SZW1peCBvZiDigJxCb3R0dHPigJ0gKGh0dHBzOi8vYm90dHRzLmNvbS8pIGJ5IOKAnFBhYmxvIFN0YW5sZXnigJ0sIGxpY2Vuc2VkIHVuZGVyIOKAnEZyZWUgZm9yIHBlcnNvbmFsIGFuZCBjb21tZXJjaWFsIHVzZeKAnSAoaHR0cHM6Ly9ib3R0dHMuY29tLyk8L2RjOnJpZ2h0cz48L3JkZjpEZXNjcmlwdGlvbj48L3JkZjpSREY+PC9tZXRhZGF0YT48ZGVmcz48ZyBpZD0ic2lkZXMtY2FibGVzMDEtYmEyYTMzZjgiPjxwYXRoIGQ9Ik0zMiAxMmMtMi45NSAxMS43LTE5LjkgNi42Ny0yMy4zNyAxOC0zLjQ2IDExLjM1IDguMDMgMjAgMTcuNTMgMjAiIHN0cm9rZT0iIzJBMzU0NCIgc3Ryb2tlLXdpZHRoPSI2IiBvcGFjaXR5PSIuOSIvPjxwYXRoIGQ9Ik0xNDQgNTVjOC40IDMuNDkgMjAuMS03LjYgMTYtMTYuNXMtMTYtNi43LTE2LTE5LjMiIHN0cm9rZT0iIzJBMzU0NCIgc3Ryb2tlLXdpZHRoPSI0IiBvcGFjaXR5PSIuOSIvPjxtYXNrIGlkPSJzaWRlc0NhYmxlczAxLWEiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIj48cmVjdCB4PSIxNSIgeT0iMzUiIHdpZHRoPSIxNiIgaGVpZ2h0PSIyMiIgcng9IjIiIGZpbGw9IndoaXRlIi8+PHJlY3QgeD0iMTMwIiB5PSI0MiIgd2lkdGg9IjIzIiBoZWlnaHQ9IjIyIiByeD0iMiIgZmlsbD0id2hpdGUiLz48cmVjdCB4PSIxMzAiIHk9IjYiIHdpZHRoPSIyMyIgaGVpZ2h0PSIxOCIgcng9IjIiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjc2lkZXNDYWJsZXMwMS1hKSI+PHBhdGggZD0iTS02IDBoMTgwdjc2SC02eiIgZmlsbD0iIzliOTMxMiIvPjxwYXRoIGQ9Ik0tNiAwaDE4MHY3NkgtNnoiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9Ii4zIi8+PC9nPjwvZz48ZmlsdGVyIGlkPSJ0b3BHbG93aW5nQnVsYjAyLWEiIHg9IjE0IiB5PSI1LjU5IiB3aWR0aD0iNTYiIGhlaWdodD0iNDciIGZpbHRlclVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj48ZmVGbG9vZCBmbG9vZC1vcGFjaXR5PSIwIiByZXN1bHQ9InIwIi8+PGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDEyNyAwIiByZXN1bHQ9InIxIi8+PGZlT2Zmc2V0Lz48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSI0Ii8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPSIwIDAgMCAwIDEgMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwLjUgMCIvPjxmZUJsZW5kIGluMj0icjAiIHJlc3VsdD0icjIiLz48ZmVCbGVuZCBpbj0iU291cmNlR3JhcGhpYyIgaW4yPSJyMiIgcmVzdWx0PSJyMyIvPjxmZUNvbG9yTWF0cml4IGluPSJTb3VyY2VBbHBoYSIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAxMjcgMCIgcmVzdWx0PSJyMSIvPjxmZU9mZnNldC8+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMiIvPjxmZUNvbXBvc2l0ZSBpbjI9InIxIiBvcGVyYXRvcj0iYXJpdGhtZXRpYyIgazI9Ii0xIiBrMz0iMSIvPjxmZUNvbG9yTWF0cml4IHZhbHVlcz0iMCAwIDAgMCAxIDAgMCAwIDAgMSAwIDAgMCAwIDEgMCAwIDAgMC41IDAiLz48ZmVCbGVuZCBpbjI9InIzIiByZXN1bHQ9InI0Ii8+PC9maWx0ZXI+PGcgaWQ9InRvcC1nbG93aW5nQnVsYjAyLWJhMmEzM2Y4Ij48ZyBmaWx0ZXI9InVybCgjdG9wR2xvd2luZ0J1bGIwMi1hKSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yMiAzMy42YTIwIDIwIDAgMSAxIDQwIDB2MTFIMjJ6IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuMyIvPjwvZz48ZWxsaXBzZSBjeD0iNDIiIGN5PSIzMC41OSIgcng9IjQiIHJ5PSI2IiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIuNiIvPjxwYXRoIGQ9Ik00MiAxNi4xYzQuOTMgMCA5LjM3IDIuMTIgMTIuNDQgNS41MW0yLjQzIDMuNXExLjA1IDEuOTggMS41MyA0LjIzIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxyZWN0IHg9IjEyIiB5PSIzNi41OSIgd2lkdGg9IjYwIiBoZWlnaHQ9IjE2IiByeD0iMSIgZmlsbD0iIzQ4NDk0QiIvPjwvZz48ZyBpZD0idGV4dHVyZS1kb3RzLWJhMmEzM2Y4Ij48cGF0aCBkPSJNNTEuNCAxMjMuOGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTMuMS0uMTdhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEzIDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0yMC02YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0yNCAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tNDktLjE0YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTI1LjIgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zMWEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuM2EyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTUxLjQgNzMuM2EyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTU3LjcgNjdhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTE1NCA2Mi44YTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0xOC45LTYuMzJhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTI1LjIgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTE4LjktNi4zMmEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybS0zMS41LTYuMzFhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjNhMi4xIDIuMSAwIDEgMSAwIDQuMTkgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjNhMi4xIDIuMSAwIDEgMSAwIDQuMTkgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtLTMxLjUtNi4zYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0tMzEuNS02LjMyYTIuMSAyLjEgMCAxIDEgMCA0LjIzIDIuMSAyLjEgMCAwIDEgMC00LjJtMTIuNiAwYTIuMSAyLjEgMCAxIDEgMCA0LjIgMi4xIDIuMSAwIDAgMSAwLTQuMm0xMi42IDBhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4yTTE0Ny43IDZhMi4xIDIuMSAwIDEgMSAwIDQuMiAyLjEgMi4xIDAgMCAxIDAtNC4ybTEyLjYgMGEyLjEgMi4xIDAgMSAxIDAgNC4yIDIuMSAyLjEgMCAwIDEgMC00LjIiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4xIi8+PC9nPjxnIGlkPSJoZWFkLXJvdW5kMDItYmEyYTMzZjgiPjxtYXNrIGlkPSJoZWFkUm91bmQwMi1hIiBzdHlsZT0ibWFzay10eXBlOmx1bWluYW5jZSI+PHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0wIDMxdi0xYy4xOC0uNDguNC0xLjUgMS0zIC44My0zLjA2IDIuNzgtNi41NiA2LTEwQzE2LjcgNi42IDM1LjE3IDAgNjUgMHM0OC4zIDYuNiA1OCAxN2MzLjIyIDMuNDQgNS4xNyA2Ljk0IDYgMTAgLjYgMS41LjgyIDIuNTIgMSAzdjQwYzAtLjEtLjAzLjUgMCAxYTU0IDU0IDAgMCAxLTEgNmMtMS4xOSA2LTMuNCAxMS45MS03IDE3LTkuNzIgMTYuMzQtMjcuNzQgMjYtNTcgMjZzLTQ3LjI4LTkuNjYtNTctMjZjLTMuNi01LjEtNS44LTExLTctMTdhNTQgNTQgMCAwIDEtMS02Yy4wMy0uNDUgMC0xLjMyIDAtMXoiIGZpbGw9IndoaXRlIi8+PC9tYXNrPjxnIG1hc2s9InVybCgjaGVhZFJvdW5kMDItYSkiPjxwYXRoIGQ9Ik0tNC0yaDEzOHYxMjRILTR6IiBmaWxsPSIjOWI5MzEyIi8+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtNDQgLTcpIiBocmVmPSIjdGV4dHVyZS1kb3RzLWJhMmEzM2Y4IiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0idGV4dHVyZSIvPjwvZz48L2c+PGcgaWQ9Im1vdXRoLWRpYWdyYW0tYmEyYTMzZjgiPjxyZWN0IHdpZHRoPSI2OCIgaGVpZ2h0PSIyNCIgcng9IjUiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9Ii4yIi8+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjE2IiByeD0iMiIgZmlsbD0iYmxhY2siIGZpbGwtb3BhY2l0eT0iLjgiLz48cGF0aCBkPSJNNSAxM2gxMWwyLTQgMyA3IDQtOCAyIDkgMy0xMSAzIDEwIDMtM2gxNWwzLTQgMiA3IDMtM2g0IiBzdHJva2U9IiM0RUZBQzkiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9nPjxnIGlkPSJleWVzLXJvdW5kLWJhMmEzM2Y4Ij48Y2lyY2xlIGN4PSIyNCIgY3k9IjMwIiByPSI2IiBmaWxsPSJ3aGl0ZSIvPjxjaXJjbGUgY3g9IjgwIiBjeT0iMzAiIHI9IjYiIGZpbGw9IndoaXRlIi8+PC9nPjxjbGlwUGF0aCBpZD0iY2xpcC1iYTJhMzNmOCI+PHJlY3Qgd2lkdGg9IjE4MCIgaGVpZ2h0PSIxODAiIHJ4PSIwIiByeT0iMCIvPjwvY2xpcFBhdGg+PC9kZWZzPjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwLWJhMmEzM2Y4KSI+PHVzZSB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2IDY2KSIgaHJlZj0iI3NpZGVzLWNhYmxlczAxLWJhMmEzM2Y4IiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0ic2lkZXMiLz48dXNlIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ5IC0uNikiIGhyZWY9IiN0b3AtZ2xvd2luZ0J1bGIwMi1iYTJhMzNmOCIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9InRvcCIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjUgNDQpIiBocmVmPSIjaGVhZC1yb3VuZDAyLWJhMmEzM2Y4IiBkYXRhLWRpY2ViZWFyLWNvbXBvbmVudD0iaGVhZCIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTYgMTI4KSIgaHJlZj0iI21vdXRoLWRpYWdyYW0tYmEyYTMzZjgiIGRhdGEtZGljZWJlYXItY29tcG9uZW50PSJtb3V0aCIvPjx1c2UgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzggNzYpIiBocmVmPSIjZXllcy1yb3VuZC1iYTJhMzNmOCIgZGF0YS1kaWNlYmVhci1jb21wb25lbnQ9ImV5ZXMiLz48L2c+PC9zdmc+"},{"rank":16,"name":"Captain Ahab","tvl":"$154.43","d1":-1.81,"d7":1.56,"d30":null,"bg":"rgb(20, 20, 20)","img":"data:image/webp;base64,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"},{"rank":17,"name":"Leo Loewe","tvl":"$3,019.16","d1":-1.27,"d7":2.44,"d30":0.01,"bg":"rgb(107, 103, 95)","img":"data:image/webp;base64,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"},{"rank":18,"name":"The Nest","tvl":"$213.80","d1":-2.03,"d7":0.41,"d30":-7.59,"bg":"rgb(111, 135, 184)","img":"data:image/webp;base64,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"},{"rank":19,"name":"EHudson","tvl":"$6.85","d1":-3.33,"d7":0.65,"d30":-13.96,"bg":"rgb(107, 103, 95)","img":"data:image/webp;base64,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"},{"rank":20,"name":"André Kostolany","tvl":"$465.97","d1":0.07,"d7":5.24,"d30":-7.55,"bg":"rgb(201, 164, 74)","img":"data:image/webp;base64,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"}];
const AVG = { name: "Ø Markowitz User", tvl: "$1,405.85", d1: -1.98, d7: -1.29, d30: -0.56 };
const AVG_APY = 7.265624456484676;

const PERIODS: { v: Period; label: string }[] = [
  { v: "24h", label: "24h" },
  { v: "7d", label: "7 days" },
  { v: "1m", label: "1 month" },
  { v: "3m", label: "3 months" },
];

const num = (s: string): number => parseFloat(s.replace(/[$,]/g, "")) || 0;
const initials = (n: string): string => {
  const parts = n.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[1][0] : "")).toUpperCase();
};

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }

// 3-month values are not on the live page: deterministic EXAMPLE values
function ex3m(name: string, d30: number | null): number | null {
  if (d30 === null) return null;
  const r = rng(hash(name + "3m"))();
  return Math.round((d30 * 1.6 + (r - 0.5) * 14) * 100) / 100;
}

function changeFor(r: { name: string; d1: number | null; d7: number | null; d30: number | null }, p: Period): number | null {
  if (p === "24h") return r.d1;
  if (p === "7d") return r.d7;
  if (p === "1m") return r.d30;
  return ex3m(r.name, r.d30);
}

function sparkPoints(name: string, p: Period, pct: number, n: number = 28): number[] {
  const rand = rng(hash(name + p));
  const pts: number[] = [0];
  let v = 0;
  const vol = Math.max(0.6, Math.abs(pct) * 0.35 + 0.8);
  for (let i = 1; i < n; i++) { v += (rand() - 0.5) * vol; pts.push(v); }
  const end = pts[n - 1];
  return pts.map((y, i) => y - (end * i) / (n - 1) + (pct * i) / (n - 1));
}

function Spark({ name, p, pct, color, w = 76, h = 30, n = 28, sw = 1.8, cls }: { name: string; p: Period; pct: number; color: string; w?: number; h?: number; n?: number; sw?: number; cls?: string }) {
  const pts = sparkPoints(name, p, pct, n);
  const min = Math.min(...pts, 0), max = Math.max(...pts, 0);
  const span = max - min || 1;
  const y = (v: number) => 3 + (h - 6) * (1 - (v - min) / span);
  const d = pts.map((v, i) => (i ? "L" : "M") + ((i / (pts.length - 1)) * (w - 4) + 1).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  return (
    <svg className={cls} width={w} height={h} viewBox={"0 0 " + w + " " + h} aria-hidden="true" style={{ flexShrink: 0 }}>
      <line x1={1} x2={w - 1} y1={y(0)} y2={y(0)} stroke="var(--lb-grey)" strokeWidth={1} strokeDasharray="1.5 3" opacity={0.7} />
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={w - 3} cy={y(pts[pts.length - 1])} r={2.4} fill={color} />
    </svg>
  );
}

const isZero = (v: number): boolean => Math.abs(v) < 0.005;

function Pct({ v, anim }: { v: number | null; anim?: boolean }) {
  if (v === null) return <span className="lb-mono" style={{ color: "var(--lb-grey)" }}>–</span>;
  if (isZero(v)) return <span className="lb-mono" style={{ color: "var(--lb-grey)", fontWeight: 600, fontSize: "var(--pct-fs, 13.5px)", whiteSpace: "nowrap" }}>– 0.00%</span>;
  const up = v > 0;
  return (
    <span className="lb-mono" style={{ color: up ? "var(--lb-up)" : "var(--lb-down)", fontWeight: 600, fontSize: "var(--pct-fs, 13.5px)", whiteSpace: "nowrap" }}>
      {up ? "↗ +" : "↘ "}{anim ? <CountUp value={v} fmt={(x: number) => x.toFixed(2)} /> : v.toFixed(2)}%
    </span>
  );
}

function Avatar({ src, bg, size, name }: { src: string; bg: string; size: number; name: string }) {
  const [failed, setFailed] = useState<boolean>(false);
  if (failed || !src) {
    return (
      <span role="img" aria-label={name} className="lb-mono" style={{ width: size, height: size, borderRadius: 999, background: "#2b4c8c", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: Math.round(size * 0.38), flexShrink: 0 }}>
        {initials(name)}
      </span>
    );
  }
  return <img src={src} alt={name} width={size} height={size} onError={() => setFailed(true)} style={{ width: size, height: size, borderRadius: 999, background: bg, objectFit: "cover", flexShrink: 0, boxShadow: "0 0 0 1px var(--lb-stone)" }} />;
}

const reduceMotion = (): boolean => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DUR = 520;

function CountUp({ value, fmt }: { value: number; fmt: (v: number) => string }) {
  const [shown, setShown] = useState<number>(value);
  const fromRef = useRef<number>(value);
  useEffect(() => {
    const from = fromRef.current;
    if (from === value || reduceMotion()) { fromRef.current = value; setShown(value); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / DUR);
      const e = 1 - Math.pow(1 - k, 3);
      const v = from + (value - from) * e;
      fromRef.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{fmt(shown)}</>;
}

function Logo() {
  const cells = [[0,0],[0,1],[0,2],[0,3],[0,4],[1,1],[2,2],[3,1],[4,0],[4,1],[4,2],[4,3],[4,4]];
  return (
    <svg width={24} height={24} viewBox="0 0 25 25" aria-hidden="true">
      {cells.map(([x, y], i) => <rect key={i} x={x * 5 + 0.5} y={y * 5 + 0.5} width={4} height={4} rx={0.5} fill={x === 2 && y === 2 ? "#d4a21a" : "#2b4c8c"} />)}
    </svg>
  );
}


// Portfolio detail data from markowitz.finance/portfolio/<wallet> (22 Dec 2026): delegate, APY, total rewards, allocation, value history.
interface PF { w: string; del_: string | null; apy: number | null; rw: number | null; al: [string, number][]; h: [number, number][]; }
const PFDATA: { P: Record<string, PF>; LOGO: Record<string, string | null> } = {"P":{"Prorookie":{"w":"7bXw…2eEN","del_":"Leo Loewe","apy":27.45,"rw":3.08,"al":[["US Dollar",36.28],["STONK",33.46],["mSol",21.79],["xORCA",8.48]],"h":[[1792144800,111.51],[1792454400,111.29],[1792800000,110.79],[1793145600,110.55],[1793491200,109.24],[1793836800,109.37],[1794182400,107.24],[1794528000,105.9],[1794787200,100.2],[1795132800,95.95],[1795377600,92.47],[1795435200,95.38],[1795492800,93.79],[1795550400,89.86],[1795608000,86.82],[1795665600,89.46],[1795723200,89.84],[1795780800,93.03],[1795838400,91.85],[1795896000,90.07],[1795953600,89.65],[1796011200,92.15],[1796068800,91.67],[1796126400,94.97],[1796184000,100.12],[1796241600,109.9],[1796299200,107.91],[1796356800,107.45],[1796414400,98.63],[1796472000,94.99],[1796529600,100.05],[1796587200,103.63],[1796644800,100.75],[1796702400,101.41],[1796760000,105.38],[1796817600,106.85],[1796875200,109.65],[1796932800,106.93],[1796990400,100.04],[1797048000,101.69],[1797105600,106.09],[1797163200,106.52],[1797220800,105.21],[1797278400,103.76],[1797336000,101.43],[1797354000,102.0],[1797368400,102.18],[1797382800,101.88],[1797397200,101.94],[1797411600,101.42],[1797426000,99.04],[1797440400,95.67],[1797454800,97.04],[1797469200,98.02],[1797483600,102.1],[1797498000,103.35],[1797512400,103.5],[1797526800,103.92],[1797541200,105.09],[1797555600,103.84],[1797570000,103.59],[1797584400,103.6],[1797598800,103.46],[1797613200,104.7],[1797627600,107.86],[1797642000,110.15],[1797656400,110.31],[1797670800,110.56],[1797685200,110.56],[1797699600,109.93],[1797714000,108.04],[1797728400,108.04],[1797742800,107.77],[1797757200,107.15],[1797771600,106.21],[1797786000,107.79],[1797800400,107.79],[1797814800,106.81],[1797829200,106.32],[1797843600,105.74],[1797858000,104.75],[1797861600,104.61],[1797865200,103.78],[1797868800,103.63],[1797872400,103.63],[1797876000,103.56],[1797879600,103.53],[1797883200,103.52],[1797886800,103.35],[1797890400,103.35],[1797894000,103.41],[1797897600,103.41],[1797901200,103.48],[1797904800,103.07],[1797908400,103.07],[1797912000,103.07],[1797915600,103.07],[1797919200,102.51],[1797922800,102.09],[1797926400,102.07],[1797930000,101.87],[1797933600,101.9],[1797937200,101.92],[1797940800,101.92],[1797944664,101.92]]},"El Tridente":{"w":"BiMJ…rsmP","del_":"Alex Markowitz⭐","apy":23.75,"rw":25.17,"al":[["STONK",58.27],["mSol",22.85],["XAUT",10.95],["xORCA",7.93]],"h":[[1792154700,310.09],[1792454400,294.68],[1792713600,882.08],[1793059200,908.71],[1793404800,922.53],[1793750400,852.27],[1794096000,619.05],[1794441600,486.84],[1794787200,445.06],[1795132800,415.08],[1795377600,392.78],[1795435200,412.01],[1795492800,401.21],[1795536000,384.21],[1795593600,357.15],[1795651200,368.02],[1795708800,374.71],[1795766400,388.15],[1795824000,388.04],[1795881600,375.9],[1795939200,377.58],[1795996800,385.36],[1796054400,379.88],[1796112000,400.43],[1796169600,422.02],[1796227200,477.11],[1796284800,512.72],[1796342400,535.78],[1796400000,473.48],[1796457600,433.1],[1796515200,434.17],[1796572800,484.45],[1796630400,457.77],[1796688000,454.65],[1796745600,489.32],[1796803200,500.89],[1796860800,560.09],[1796918400,523.36],[1796976000,467.74],[1797033600,462.57],[1797091200,494.61],[1797148800,528.95],[1797206400,509.02],[1797264000,499.2],[1797321600,472.47],[1797350400,485.21],[1797364800,486.28],[1797379200,485.13],[1797393600,484.46],[1797408000,480.27],[1797422400,460.53],[1797436800,436.53],[1797451200,439.45],[1797465600,454.25],[1797480000,486.74],[1797494400,496.97],[1797508800,493.58],[1797523200,497.99],[1797537600,507.02],[1797552000,498.39],[1797566400,497.03],[1797580800,497.02],[1797595200,496.21],[1797609600,493.04],[1797624000,529.43],[1797638400,546.16],[1797652800,547.49],[1797667200,547.7],[1797681600,547.99],[1797696000,548.05],[1797710400,526.62],[1797724800,526.62],[1797739200,524.73],[1797753600,519.6],[1797768000,511.74],[1797782400,524.76],[1797796800,524.37],[1797811200,518.32],[1797825600,518.11],[1797840000,514.29],[1797854400,505.47],[1797860700,502.92],[1797864300,498.56],[1797867900,494.43],[1797871500,494.43],[1797875100,494.24],[1797878700,493.99],[1797882300,493.91],[1797885900,493.08],[1797889500,493.08],[1797893100,493.3],[1797896700,493.36],[1797900300,493.68],[1797903900,490.36],[1797907500,490.36],[1797911100,490.36],[1797914700,490.2],[1797918300,487.19],[1797921900,483.91],[1797925500,482.9],[1797929100,481.25],[1797932700,481.4],[1797936300,481.5],[1797939900,481.5],[1797943500,481.5],[1797944664,481.32]]},"Merja":{"w":"EEUp…3rX5","del_":"Xuan Long","apy":19.64,"rw":2.34,"al":[["xORCA",79.86],["STONK",20.14]],"h":[[1792359000,50.5],[1792627200,54.01],[1792972800,50.59],[1793318400,47.62],[1793664000,45.56],[1793923200,95.32],[1794268800,87.4],[1794614400,80.28],[1794960000,77.18],[1795305600,72.22],[1795406400,73.62],[1795464000,73.43],[1795521600,71.8],[1795579200,68.39],[1795636800,68.36],[1795694400,69.61],[1795752000,72.05],[1795809600,73.76],[1795867200,72.78],[1795924800,73.36],[1795982400,74.16],[1796040000,75.4],[1796097600,76.8],[1796155200,78.53],[1796212800,80.6],[1796270400,86.49],[1796328000,80.66],[1796385600,78.44],[1796428800,107.58],[1796486400,105.89],[1796544000,115.32],[1796601600,119.14],[1796659200,115.68],[1796716800,116.02],[1796774400,117.52],[1796832000,118.87],[1796889600,117.68],[1796947200,114.42],[1797004800,110.5],[1797062400,113.48],[1797120000,116.14],[1797177600,117.64],[1797235200,114.66],[1797292800,107.57],[1797343200,107.28],[1797357600,107.17],[1797372000,107.17],[1797386400,107.13],[1797400800,107.13],[1797415200,106.78],[1797429600,105.27],[1797444000,101.65],[1797458400,102.81],[1797472800,104.44],[1797487200,106.94],[1797501600,106.71],[1797516000,108.18],[1797530400,110.14],[1797544800,110.71],[1797559200,110.28],[1797573600,110.28],[1797588000,110.24],[1797602400,109.44],[1797616800,112.02],[1797631200,115.83],[1797645600,117.16],[1797660000,117.57],[1797674400,117.57],[1797688800,117.57],[1797703200,116.49],[1797717600,116.0],[1797732000,116.0],[1797746400,115.91],[1797760800,115.52],[1797775200,115.8],[1797789600,114.35],[1797804000,114.35],[1797818400,112.87],[1797832800,112.56],[1797847200,112.12],[1797858900,110.92],[1797862500,110.81],[1797866100,110.38],[1797869700,108.82],[1797873300,108.82],[1797876900,108.4],[1797880500,108.4],[1797884100,108.4],[1797887700,108.32],[1797891300,108.32],[1797894900,108.32],[1797898500,108.32],[1797902100,108.1],[1797905700,108.07],[1797909300,108.07],[1797912900,108.07],[1797916500,108.07],[1797920100,106.13],[1797923700,105.97],[1797927300,105.85],[1797930900,105.85],[1797934500,106.18],[1797938100,106.18],[1797941700,106.18],[1797944665,106.18]]},"Patrick":{"w":"A5i2…Snv5","del_":"Leo Loewe","apy":16.36,"rw":104.8,"al":[["ZEC",20.68],["SOL",18.62],["JUP",16.86],["STONK",13.09],["mSol",8.46],["BTC",8.23],["XAUT",5.19],["US Dollar",4.96],["AAVE",3.92]],"h":[[1791851400,2046.87],[1792055700,3605.78],[1792368000,3624.51],[1792627200,4839.39],[1792972800,4559.57],[1793318400,4490.64],[1793664000,4381.29],[1794009600,4465.39],[1794355200,4163.6],[1794700800,3620.59],[1795046400,3716.59],[1795363200,3493.35],[1795420800,3509.7],[1795478400,3550.61],[1795536000,3449.26],[1795593600,3407.69],[1795651200,3423.77],[1795708800,3417.32],[1795766400,3483.5],[1795824000,3463.84],[1795881600,3440.37],[1795939200,3438.46],[1795996800,3453.72],[1796054400,3455.09],[1796112000,3531.51],[1796169600,3548.88],[1796227200,3524.3],[1796284800,3354.14],[1796342400,3464.23],[1796400000,3352.41],[1796457600,3049.86],[1796515200,3009.5],[1796572800,3153.84],[1796630400,3172.96],[1796688000,3117.98],[1796745600,3124.67],[1796803200,3156.67],[1796860800,3233.41],[1796918400,3161.3],[1796976000,3074.95],[1797033600,3061.1],[1797091200,3096.59],[1797148800,3114.39],[1797206400,3107.49],[1797264000,3076.93],[1797321600,2947.42],[1797350400,2949.09],[1797364800,2968.42],[1797379200,2949.75],[1797393600,2948.4],[1797408000,2947.24],[1797422400,2935.08],[1797436800,2894.54],[1797451200,2894.09],[1797465600,2920.94],[1797480000,2961.55],[1797494400,2983.89],[1797508800,3003.28],[1797523200,3024.09],[1797537600,3046.03],[1797552000,3010.09],[1797566400,2991.51],[1797580800,2991.1],[1797595200,2983.23],[1797608700,8711.28],[1797620400,8918.56],[1797634800,9079.08],[1797649200,9206.39],[1797663600,9221.38],[1797678000,9235.76],[1797692400,9232.82],[1797706800,9124.85],[1797721200,9129.9],[1797735600,9129.91],[1797750000,9103.62],[1797764400,9083.49],[1797778800,9181.36],[1797793200,9135.87],[1797807600,8995.59],[1797822000,8992.56],[1797836400,8970.05],[1797850800,8873.76],[1797859800,8843.75],[1797863400,8818.27],[1797867000,8731.19],[1797870600,8706.57],[1797874200,8700.82],[1797877800,8695.66],[1797881400,8689.01],[1797885000,8654.22],[1797888600,8637.03],[1797892200,8636.75],[1797895800,8641.06],[1797899400,8632.54],[1797903000,8609.27],[1797906600,8609.27],[1797910200,8615.68],[1797913800,8617.52],[1797917400,8587.24],[1797921000,8561.3],[1797924600,8546.71],[1797928200,8533.92],[1797931800,8539.04],[1797935400,8539.06],[1797939000,8544.71],[1797942600,8544.71],[1797944665,8543.16]]},"IAPEIN":{"w":"8d5q…99Xt","del_":"Alex Markowitz⭐","apy":16.48,"rw":0.85,"al":[["JUP",36.89],["XAUT",36.66],["STONK",26.45]],"h":[[1793628000,21.33],[1793836800,52.57],[1794182400,38.15],[1794528000,39.3],[1794873600,37.57],[1795219200,33.65],[1795392000,33.76],[1795449600,36.66],[1795507200,35.3],[1795564800,33.57],[1795622400,31.82],[1795680000,33.55],[1795737600,34.05],[1795795200,35.35],[1795852800,35.29],[1795910400,34.62],[1795968000,34.65],[1796025600,35.16],[1796083200,35.08],[1796140800,36.38],[1796198400,37.4],[1796256000,39.54],[1796313600,39.07],[1796371200,38.51],[1796428800,33.94],[1796486400,33.25],[1796544000,35.12],[1796601600,36.97],[1796659200,36.25],[1796716800,36.64],[1796774400,37.16],[1796832000,38.23],[1796889600,38.66],[1796947200,37.2],[1797004800,35.09],[1797062400,36.12],[1797120000,37.86],[1797177600,37.99],[1797235200,37.63],[1797292800,35.89],[1797343200,35.83],[1797357600,35.74],[1797372000,35.78],[1797386400,35.71],[1797400800,35.7],[1797415200,35.53],[1797429600,34.8],[1797444000,33.94],[1797458400,34.44],[1797472800,34.85],[1797487200,36.02],[1797501600,36.2],[1797516000,36.58],[1797530400,37.21],[1797544800,37.26],[1797559200,37.06],[1797573600,37.0],[1797588000,36.83],[1797602400,36.74],[1797616800,37.05],[1797631200,38.44],[1797645600,38.63],[1797660000,38.59],[1797674400,38.59],[1797688800,38.59],[1797703200,38.11],[1797717600,37.89],[1797732000,37.89],[1797746400,37.84],[1797760800,37.67],[1797775200,37.8],[1797789600,37.8],[1797804000,37.54],[1797818400,37.37],[1797832800,37.21],[1797847200,36.91],[1797858900,36.71],[1797862500,36.57],[1797866100,36.31],[1797869700,36.26],[1797873300,36.26],[1797876900,36.23],[1797880500,36.23],[1797884100,36.2],[1797887700,36.07],[1797891300,36.07],[1797894900,36.06],[1797898500,36.06],[1797902100,35.96],[1797905700,35.95],[1797909300,35.94],[1797912900,35.94],[1797916500,35.9],[1797920100,35.78],[1797923700,35.68],[1797927300,35.62],[1797930900,35.62],[1797934500,35.62],[1797938100,35.62],[1797941700,35.62],[1797944665,35.58]]},"Randolph":{"w":"8TaA…fjFV","del_":"Alex Markowitz⭐","apy":15.5,"rw":0.76,"al":[["XAUT",35.45],["LINK",34.97],["STONK",29.58]],"h":[[1793636100,50.07],[1793923200,48.53],[1794268800,39.08],[1794614400,36.27],[1794960000,34.64],[1795305600,30.77],[1795406400,31.11],[1795464000,32.64],[1795521600,31.76],[1795579200,30.66],[1795636800,30.2],[1795694400,30.71],[1795752000,31.68],[1795809600,31.99],[1795867200,31.71],[1795924800,31.31],[1795982400,31.73],[1796040000,31.62],[1796097600,31.9],[1796155200,33.14],[1796212800,34.45],[1796270400,39.06],[1796328000,35.78],[1796385600,34.74],[1796443200,31.28],[1796500800,31.51],[1796558400,33.22],[1796616000,32.26],[1796673600,32.49],[1796731200,34.0],[1796788800,33.61],[1796846400,34.49],[1796904000,35.02],[1796961600,33.56],[1797019200,32.32],[1797076800,33.17],[1797134400,34.27],[1797192000,33.99],[1797249600,33.61],[1797307200,32.68],[1797346800,33.09],[1797361200,33.08],[1797375600,33.22],[1797390000,33.17],[1797404400,33.11],[1797418800,32.58],[1797433200,31.68],[1797447600,31.28],[1797462000,31.82],[1797476400,32.63],[1797490800,33.62],[1797505200,33.74],[1797519600,34.02],[1797534000,34.56],[1797548400,34.56],[1797562800,34.33],[1797577200,34.31],[1797591600,34.28],[1797606000,34.15],[1797620400,35.19],[1797634800,35.99],[1797649200,36.3],[1797663600,36.26],[1797678000,36.26],[1797692400,36.26],[1797706800,35.51],[1797721200,35.51],[1797735600,35.51],[1797750000,35.47],[1797764400,35.28],[1797778800,35.42],[1797793200,35.42],[1797807600,35.31],[1797822000,35.35],[1797836400,35.18],[1797850800,34.93],[1797859800,34.86],[1797863400,34.75],[1797867000,34.58],[1797870600,34.57],[1797874200,34.45],[1797877800,34.45],[1797881400,34.45],[1797885000,34.45],[1797888600,34.45],[1797892200,34.44],[1797895800,34.44],[1797899400,34.44],[1797903000,34.32],[1797906600,34.32],[1797910200,34.32],[1797913800,34.32],[1797917400,34.22],[1797921000,33.98],[1797924600,33.88],[1797928200,33.82],[1797931800,33.82],[1797935400,33.82],[1797939000,33.82],[1797942600,33.82],[1797944666,33.78]]},"Port Olympic DeFi Boy":{"w":"9p3N…u62m","del_":"Alex Markowitz⭐","apy":14.06,"rw":9.79,"al":[["XAUT",39.07],["BTC",31.93],["ZEC",29.0]],"h":[[1791889200,49.2],[1792195200,47.77],[1792505700,197.44],[1792800000,193.8],[1793145600,205.02],[1793491200,198.35],[1793836800,205.19],[1794182400,197.34],[1794528000,176.87],[1794873600,164.86],[1795219200,147.69],[1795392000,151.85],[1795449600,160.42],[1795507200,150.89],[1795564800,147.4],[1795622400,142.76],[1795680000,150.04],[1795737600,145.91],[1795795200,148.46],[1795852800,149.03],[1795910400,148.15],[1795968000,147.91],[1796025600,150.85],[1796083200,153.72],[1796140800,156.13],[1796198400,153.29],[1796256000,151.55],[1796313600,153.74],[1796371200,152.65],[1796428800,148.3],[1796486400,138.63],[1796544000,140.9],[1796601600,144.04],[1796659200,142.54],[1796716800,141.25],[1796774400,141.07],[1796832000,145.42],[1796889600,145.21],[1796947200,140.4],[1797004800,136.3],[1797062400,138.93],[1797120000,139.24],[1797177600,139.4],[1797235200,138.84],[1797292800,131.11],[1797343200,131.29],[1797357600,129.34],[1797372000,130.61],[1797386400,129.8],[1797400800,129.88],[1797415200,128.77],[1797429600,128.59],[1797444000,126.73],[1797458400,128.56],[1797472800,131.02],[1797487200,131.22],[1797501600,131.59],[1797516000,132.35],[1797530400,133.44],[1797544800,134.11],[1797559200,132.7],[1797573600,131.7],[1797588000,131.24],[1797602400,130.72],[1797616800,132.43],[1797631200,132.81],[1797645600,134.8],[1797660000,134.8],[1797674400,134.99],[1797688800,134.99],[1797703200,134.53],[1797717600,134.58],[1797732000,134.58],[1797746400,134.19],[1797760800,134.19],[1797775200,135.64],[1797789600,134.5],[1797804000,134.21],[1797818400,133.67],[1797832800,133.32],[1797847200,132.53],[1797858900,132.17],[1797862500,132.03],[1797866100,131.41],[1797869700,130.33],[1797873300,130.25],[1797876900,130.25],[1797880500,130.25],[1797884100,130.25],[1797887700,129.78],[1797891300,129.78],[1797894900,129.69],[1797898500,129.44],[1797902100,129.17],[1797905700,129.17],[1797909300,129.48],[1797912900,129.59],[1797916500,129.44],[1797920100,128.8],[1797923700,128.63],[1797927300,128.5],[1797930900,128.54],[1797934500,128.59],[1797938100,128.62],[1797941700,128.62],[1797944666,128.45]]},"BerlinTrumpet":{"w":"7Vx1…1Txh","del_":null,"apy":14.55,"rw":7.65,"al":[["ZEC",73.74],["US Dollar",26.26]],"h":[[1792956600,70.94],[1793232000,71.22],[1793577600,67.49],[1793923200,65.56],[1794268800,63.87],[1794528000,384.09],[1794787200,362.1],[1795132800,356.24],[1795363200,343.91],[1795420800,349.6],[1795478400,352.98],[1795536000,342.0],[1795593600,338.08],[1795651200,343.87],[1795708800,346.01],[1795766400,353.86],[1795824000,350.0],[1795881600,348.16],[1795939200,348.61],[1795996800,348.56],[1796054400,347.39],[1796112000,354.85],[1796158800,607.05],[1796198400,373.02],[1796256000,388.66],[1796313600,371.7],[1796371200,362.79],[1796417100,321.92],[1796472000,287.17],[1796529600,291.67],[1796587200,293.43],[1796644800,288.46],[1796702400,272.86],[1796760000,271.37],[1796817600,273.87],[1796875200,284.35],[1796932800,276.38],[1796990400,264.03],[1797048000,262.62],[1797105600,267.04],[1797163200,265.73],[1797220800,264.87],[1797278400,257.48],[1797336000,238.56],[1797354000,232.75],[1797368400,236.63],[1797382800,236.63],[1797397200,236.63],[1797411600,236.63],[1797426000,235.41],[1797440400,232.2],[1797454800,237.18],[1797469200,242.84],[1797483600,243.14],[1797498000,244.83],[1797512400,245.78],[1797526800,248.74],[1797541200,250.56],[1797555600,248.46],[1797570000,245.51],[1797584400,245.09],[1797598800,243.92],[1797613200,247.12],[1797627600,247.12],[1797642000,250.95],[1797656400,252.37],[1797670800,252.37],[1797685200,252.37],[1797699600,252.1],[1797714000,250.27],[1797728400,250.51],[1797742800,250.17],[1797757200,250.17],[1797771600,250.17],[1797786000,252.61],[1797800400,250.91],[1797814800,248.78],[1797829200,248.78],[1797843600,246.44],[1797858000,246.02],[1797861600,245.89],[1797865200,244.26],[1797868800,239.48],[1797872400,239.48],[1797876000,239.11],[1797879600,239.11],[1797883200,239.11],[1797886800,237.66],[1797890400,237.66],[1797894000,237.66],[1797897600,236.21],[1797901200,236.03],[1797904800,234.99],[1797908400,234.99],[1797912000,234.99],[1797915600,234.99],[1797919200,233.24],[1797922800,233.24],[1797926400,232.63],[1797930000,232.63],[1797933600,232.63],[1797937200,232.63],[1797940800,232.63],[1797944667,232.63]]},"Jule Jule Official":{"w":"9EUm…Te3o","del_":"Jule Jule Official","apy":12.43,"rw":5.1,"al":[["SPCX",23.17],["SOL",11.44],["wETH",11.39],["JUP",11.27],["xORCA",11.17],["ZEC",10.5],["BTC",10.08],["AAVE",5.74],["STONK",5.26]],"h":[[1792129500,4.91],[1792368000,101.26],[1792713600,103.22],[1792886400,431.55],[1793100600,266.73],[1793232000,434.02],[1793577600,418.38],[1793836800,350.03],[1794182400,315.32],[1794528000,299.32],[1794873600,277.86],[1795219200,252.42],[1795392000,259.49],[1795449600,278.17],[1795507200,263.94],[1795564800,253.16],[1795622400,241.34],[1795680000,254.79],[1795737600,254.28],[1795795200,259.45],[1795852800,260.17],[1795910400,258.3],[1795968000,257.22],[1796025600,262.0],[1796083200,265.81],[1796140800,271.83],[1796198400,271.17],[1796256000,272.23],[1796313600,265.97],[1796371200,264.5],[1796428800,237.33],[1796486400,225.28],[1796544000,235.05],[1796601600,244.74],[1796659200,242.95],[1796716800,240.07],[1796774400,241.47],[1796832000,249.36],[1796889600,247.86],[1796947200,242.95],[1797004800,235.91],[1797062400,240.11],[1797120000,243.3],[1797177600,245.05],[1797235200,243.44],[1797292800,232.08],[1797343200,231.24],[1797357600,229.72],[1797372000,230.73],[1797386400,229.96],[1797400800,231.25],[1797415200,230.29],[1797429600,229.47],[1797444000,224.76],[1797458400,226.48],[1797472800,229.88],[1797487200,232.23],[1797501600,233.77],[1797516000,236.18],[1797530400,240.04],[1797544800,241.03],[1797559200,239.01],[1797573600,237.8],[1797588000,237.22],[1797602400,236.66],[1797616800,240.17],[1797631200,243.57],[1797645600,249.25],[1797660000,249.61],[1797674400,250.17],[1797688800,250.17],[1797703200,249.17],[1797717600,248.97],[1797732000,248.97],[1797746400,248.54],[1797760800,248.32],[1797775200,250.03],[1797789600,248.62],[1797804000,247.71],[1797818400,245.68],[1797832800,245.0],[1797847200,243.8],[1797858900,242.67],[1797862500,242.17],[1797866100,241.03],[1797869700,239.77],[1797873300,239.72],[1797876900,239.5],[1797880500,239.49],[1797884100,239.29],[1797887700,238.35],[1797891300,238.35],[1797894900,238.4],[1797898500,238.23],[1797902100,237.99],[1797905700,237.97],[1797909300,238.17],[1797912900,238.24],[1797916500,238.24],[1797920100,236.9],[1797923700,236.4],[1797927300,236.24],[1797930900,236.27],[1797934500,236.46],[1797938100,236.55],[1797941700,236.55],[1797944667,236.55]]},"Vernon":{"w":"8u9S…8t2e","del_":"Leo Loewe","apy":10.97,"rw":1.7,"al":[["SPYx",55.91],["ZEC",21.98],["QQQx",12.98],["BTC",7.86],["XAUT",1.27]],"h":[[1789497000,3.0],[1789575300,10.21],[1789660800,0],[1789747200,52.6],[1790035200,196.41],[1790380800,196.36],[1790812800,192.54],[1791158400,205.16],[1791590400,193.94],[1791849600,163.02],[1792004400,157.16],[1792014300,170.7],[1792368000,165.18],[1792800000,167.07],[1793232000,170.52],[1793664000,154.82],[1794096000,147.68],[1794355200,143.72],[1794787200,137.6],[1795219200,125.42],[1795406400,127.4],[1795464000,71.02],[1795536000,68.87],[1795608000,68.67],[1795680000,69.49],[1795752000,68.92],[1795824000,69.5],[1795896000,69.19],[1795968000,69.08],[1796040000,69.98],[1796112000,71.99],[1796184000,71.55],[1796256000,71.2],[1796328000,73.08],[1796400000,72.86],[1796472000,70.05],[1796544000,70.14],[1796616000,70.48],[1796688000,69.19],[1796760000,69.21],[1796832000,70.22],[1796904000,70.22],[1796976000,67.8],[1797048000,67.75],[1797120000,68.08],[1797192000,68.09],[1797264000,67.58],[1797336000,65.47],[1797357600,64.69],[1797375600,64.83],[1797393600,64.75],[1797411600,64.73],[1797429600,64.58],[1797447600,64.33],[1797465600,65.13],[1797483600,65.31],[1797501600,65.45],[1797519600,65.86],[1797537600,66.15],[1797555600,65.87],[1797573600,65.6],[1797591600,65.46],[1797609600,65.52],[1797627600,66.37],[1797645600,67.05],[1797663600,67.17],[1797681600,67.25],[1797699600,67.23],[1797717600,67.1],[1797735600,67.1],[1797753600,67.03],[1797771600,67.03],[1797789600,67.18],[1797807600,66.87],[1797825600,66.85],[1797843600,66.63],[1797858900,66.56],[1797863400,66.54],[1797867900,65.98],[1797872400,65.98],[1797876900,65.96],[1797881400,65.96],[1797885900,65.82],[1797890400,65.82],[1797894900,65.79],[1797899400,65.7],[1797903900,65.6],[1797908400,65.61],[1797912900,65.65],[1797917400,65.5],[1797921900,65.47],[1797926400,65.41],[1797930900,65.42],[1797935400,65.43],[1797939900,65.43],[1797944668,65.43]]},"BlindSurvivor":{"w":"25wd…vx9W","del_":null,"apy":9.31,"rw":1.03,"al":[["SOL",41.69],["ZEC",28.79],["US Dollar",17.89],["JUP",11.63]],"h":[[1791892800,95.6],[1792195200,92.94],[1792540800,96.55],[1792886400,92.57],[1793232000,95.07],[1793577600,89.63],[1793923200,87.46],[1794268800,85.26],[1794614400,76.21],[1794960000,74.25],[1795305600,67.14],[1795406400,68.11],[1795464000,70.46],[1795521600,67.46],[1795579200,65.66],[1795636800,66.44],[1795694400,66.88],[1795752000,67.66],[1795809600,67.93],[1795867200,67.62],[1795924800,67.02],[1795982400,67.76],[1796040000,68.02],[1796097600,70.87],[1796155200,71.37],[1796212800,69.71],[1796270400,68.42],[1796328000,69.44],[1796385600,69.95],[1796443200,61.54],[1796500800,61.0],[1796558400,63.15],[1796616000,64.36],[1796673600,61.63],[1796731200,62.0],[1796788800,61.49],[1796846400,62.22],[1796904000,62.89],[1796961600,60.67],[1797019200,58.78],[1797076800,59.98],[1797134400,60.09],[1797192000,60.27],[1797249600,60.05],[1797307200,56.13],[1797346800,56.34],[1797361200,55.92],[1797375600,56.09],[1797390000,55.84],[1797404400,55.96],[1797418800,55.71],[1797433200,55.4],[1797447600,54.79],[1797462000,55.53],[1797476400,56.25],[1797490800,56.76],[1797505200,57.49],[1797519600,58.23],[1797534000,58.59],[1797548400,58.64],[1797562800,57.31],[1797577200,57.25],[1797591600,57.0],[1797606000,57.18],[1797620400,58.12],[1797634800,58.64],[1797649200,59.61],[1797663600,59.79],[1797678000,59.91],[1797692400,59.88],[1797706800,59.61],[1797721200,59.67],[1797735600,59.67],[1797750000,59.51],[1797764400,59.51],[1797778800,60.31],[1797793200,59.9],[1797807600,58.98],[1797822000,58.98],[1797836400,58.94],[1797850800,58.42],[1797859800,58.26],[1797863400,58.18],[1797867000,57.65],[1797870600,57.43],[1797874200,57.37],[1797877800,57.34],[1797881400,57.29],[1797885000,57.01],[1797888600,56.94],[1797892200,56.94],[1797895800,56.99],[1797899400,56.92],[1797903000,56.82],[1797906600,56.82],[1797910200,56.84],[1797913800,56.84],[1797917400,56.62],[1797921000,56.47],[1797924600,56.41],[1797928200,56.35],[1797931800,56.4],[1797935400,56.4],[1797939000,56.47],[1797942600,56.47],[1797944668,56.47]]},"Coloseum":{"w":"2QHJ…qV5A","del_":"Leo Loewe","apy":7.88,"rw":8.15,"al":[["QUBT",48.4],["Hype",24.43],["ZEC",17.94],["SOL",7.05],["JUP",2.19]],"h":[[1790952300,110.06],[1791026100,111.6],[1791244800,111.42],[1791590400,106.23],[1791849600,262.0],[1792195200,238.94],[1792454400,289.76],[1792713600,304.94],[1792972800,335.59],[1793318400,342.28],[1793664000,318.03],[1794009600,314.29],[1794182400,204.95],[1794528000,186.92],[1794873600,174.13],[1795219200,149.49],[1795392000,151.64],[1795449600,165.65],[1795507200,157.83],[1795564800,147.89],[1795622400,139.85],[1795680000,149.22],[1795737600,147.09],[1795795200,155.24],[1795852800,155.45],[1795910400,154.88],[1795968000,154.23],[1796025600,157.61],[1796083200,164.59],[1796140800,167.97],[1796198400,166.83],[1796256000,164.56],[1796313600,176.64],[1796371200,176.02],[1796428800,168.99],[1796486400,162.94],[1796544000,168.09],[1796601600,169.55],[1796659200,164.11],[1796716800,160.75],[1796774400,160.65],[1796832000,164.32],[1796889600,168.53],[1796947200,161.63],[1797004800,157.29],[1797062400,158.71],[1797120000,158.72],[1797177600,159.57],[1797235200,159.39],[1797292800,152.91],[1797343200,152.66],[1797357600,151.55],[1797372000,153.62],[1797386400,152.93],[1797400800,152.99],[1797415200,152.72],[1797429600,152.93],[1797444000,148.29],[1797458400,149.13],[1797472800,151.69],[1797487200,151.97],[1797501600,152.5],[1797516000,153.69],[1797530400,154.56],[1797544800,157.98],[1797559200,156.4],[1797573600,155.76],[1797588000,155.44],[1797602400,155.3],[1797616800,162.57],[1797631200,164.63],[1797645600,166.38],[1797660000,166.49],[1797674400,166.55],[1797688800,167.3],[1797703200,166.89],[1797717600,166.95],[1797732000,166.95],[1797746400,166.83],[1797760800,166.83],[1797775200,168.11],[1797789600,167.41],[1797804000,167.58],[1797818400,167.01],[1797832800,167.19],[1797847200,166.64],[1797858900,167.37],[1797862500,167.31],[1797866100,166.97],[1797869700,166.14],[1797873300,166.07],[1797876900,165.14],[1797880500,164.88],[1797884100,164.85],[1797887700,164.18],[1797891300,164.18],[1797894900,164.17],[1797898500,163.97],[1797902100,163.79],[1797905700,163.79],[1797909300,163.8],[1797912900,163.8],[1797916500,163.8],[1797920100,163.23],[1797923700,162.9],[1797927300,162.8],[1797930900,162.8],[1797934500,162.82],[1797938100,162.93],[1797941700,162.93],[1797944668,162.93]]},"attila":{"w":"24dW…gxDc","del_":null,"apy":7.52,"rw":7.2,"al":[["US Dollar",38.42],["wETH",18.85],["BTC",18.57],["SOL",18.06],["ZEC",6.11]],"h":[[1793218500,1017.91],[1793491200,979.97],[1793836800,1004.55],[1794182400,949.16],[1794528000,898.79],[1794873600,837.85],[1795219200,790.76],[1795392000,808.31],[1795449600,843.51],[1795507200,810.28],[1795564800,801.29],[1795622400,785.39],[1795680000,806.06],[1795737600,801.31],[1795795200,803.55],[1795852800,804.03],[1795910400,800.91],[1795968000,798.68],[1796025600,803.43],[1796083200,806.86],[1796140800,816.82],[1796198400,811.88],[1796256000,805.21],[1796313600,779.6],[1796371200,773.57],[1796428800,720.17],[1796486400,690.22],[1796544000,709.36],[1796601600,727.42],[1796659200,733.17],[1796716800,724.91],[1796774400,725.2],[1796832000,747.18],[1796889600,739.06],[1796947200,723.84],[1797004800,711.51],[1797062400,717.99],[1797120000,719.2],[1797177600,721.4],[1797235200,719.79],[1797292800,696.64],[1797343200,696.84],[1797357600,692.19],[1797372000,695.46],[1797386400,691.87],[1797400800,692.93],[1797415200,689.47],[1797429600,689.68],[1797444000,677.75],[1797458400,681.04],[1797472800,691.03],[1797487200,692.93],[1797501600,695.88],[1797516000,702.28],[1797530400,712.33],[1797544800,713.09],[1797559200,705.21],[1797573600,700.85],[1797588000,700.16],[1797602400,697.97],[1797616800,708.51],[1797631200,713.68],[1797645600,724.29],[1797660000,725.5],[1797674400,728.27],[1797688800,728.27],[1797703200,727.21],[1797717600,727.47],[1797732000,727.47],[1797746400,725.72],[1797760800,725.72],[1797775200,730.7],[1797789600,727.49],[1797804000,726.32],[1797818400,722.51],[1797832800,720.25],[1797847200,717.56],[1797858900,715.25],[1797862500,713.93],[1797866100,711.45],[1797869700,710.25],[1797873300,710.16],[1797876900,709.96],[1797880500,709.92],[1797884100,709.74],[1797887700,707.68],[1797891300,707.68],[1797894900,708.03],[1797898500,707.76],[1797902100,707.73],[1797905700,707.73],[1797909300,708.83],[1797912900,709.17],[1797916500,709.17],[1797920100,706.7],[1797923700,704.71],[1797927300,704.55],[1797930900,704.71],[1797934500,705.13],[1797938100,705.58],[1797941700,705.58],[1797944669,705.58]]},"Captain Ahab":{"w":"CBYZ…8xXA","del_":null,"apy":7.14,"rw":0.82,"al":[["LINK",29.44],["ZEC",25.21],["BTC",18.87],["Hype",16.25],["XAUT",5.29],["SOL",4.94]],"h":[[1795879800,176.48],[1795910400,176.31],[1795953600,173.58],[1795996800,176.77],[1796040000,178.31],[1796083200,181.54],[1796126400,184.98],[1796169600,184.82],[1796212800,181.18],[1796256000,179.01],[1796299200,164.7],[1796342400,180.34],[1796385600,176.42],[1796428800,163.55],[1796472000,155.3],[1796515200,156.28],[1796558400,157.49],[1796601600,160.87],[1796644800,161.85],[1796688000,156.39],[1796731200,157.2],[1796774400,156.86],[1796817600,156.97],[1796860800,161.1],[1796904000,160.18],[1796947200,156.53],[1796990400,152.42],[1797033600,150.76],[1797076800,152.87],[1797120000,152.84],[1797163200,153.52],[1797206400,153.39],[1797249600,152.5],[1797292800,145.81],[1797336000,144.5],[1797350400,143.51],[1797361200,144.71],[1797372000,145.99],[1797382800,145.27],[1797393600,145.06],[1797404400,145.17],[1797415200,144.34],[1797426000,144.5],[1797436800,142.94],[1797447600,142.61],[1797458400,143.75],[1797469200,145.65],[1797480000,147.4],[1797490800,148.61],[1797501600,148.91],[1797512400,150.49],[1797523200,151.61],[1797534000,152.82],[1797544800,153.21],[1797555600,151.37],[1797566400,150.49],[1797577200,150.48],[1797588000,150.11],[1797598800,150.04],[1797609600,150.62],[1797620400,152.23],[1797631200,152.73],[1797642000,155.02],[1797652800,156.47],[1797663600,156.53],[1797674400,156.69],[1797685200,156.69],[1797696000,156.63],[1797706800,156.2],[1797717600,156.27],[1797728400,156.27],[1797739200,155.97],[1797750000,155.94],[1797760800,155.94],[1797771600,155.81],[1797782400,156.71],[1797793200,156.15],[1797804000,156.43],[1797814800,155.7],[1797825600,155.68],[1797836400,155.54],[1797847200,154.87],[1797858000,154.57],[1797860700,154.53],[1797863400,154.48],[1797866100,153.94],[1797868800,152.88],[1797871500,152.42],[1797874200,152.33],[1797876900,152.14],[1797879600,152.14],[1797882300,151.98],[1797885000,151.45],[1797887700,151.32],[1797890400,151.32],[1797893100,151.34],[1797895800,151.27],[1797898500,151.02],[1797901200,150.99],[1797903900,150.76],[1797906600,150.76],[1797909300,150.99],[1797912000,151.05],[1797914700,151.04],[1797917400,150.63],[1797920100,149.69],[1797922800,149.64],[1797925500,149.31],[1797928200,149.3],[1797930900,149.32],[1797933600,149.38],[1797936300,149.46],[1797939000,149.46],[1797941700,149.46],[1797944669,149.43]]},"Leo Loewe":{"w":"6aMg…onoZ","del_":"Leo Loewe","apy":6.49,"rw":35.4,"al":[["STONK",7.06],["US Dollar",6.93],["BTC",6.35],["SOL",5.44],["XAUT",5.11],["xORCA",4.84],["Hype",4.72],["wETH",4.62],["mSol",4.18],["AAVE",3.97],["UNI",3.93],["LINK",3.93],["RKLB",3.9],["GOOGLx",3.87],["SPCX",3.8],["ZEC",3.72],["JUP",3.71],["SQQQ",3.64],["SPYx",3.32],["QQQx",3.29],["QUBT",3.25],["NVDAx",3.21],["MU",3.2]],"h":[[1789793100,70.18],[1790208000,71.42],[1790467200,49.2],[1790640000,57.4],[1790913600,1226.82],[1791088200,771.0],[1791159300,607.36],[1791177300,1203.48],[1791417600,1288.83],[1791511200,1759.66],[1791646200,2266.26],[1791763200,2585.75],[1792108800,2416.22],[1792454400,2345.46],[1792490400,2650.19],[1792627200,2991.77],[1792732500,3080.19],[1792972800,3191.19],[1793404800,3133.28],[1793836800,3150.58],[1794268800,2761.18],[1794497400,2755.6],[1794700800,2537.0],[1795132800,2551.38],[1795392000,2401.97],[1795464000,2524.73],[1795536000,2412.33],[1795608000,2341.63],[1795680000,2384.66],[1795752000,2428.58],[1795824000,2440.7],[1795896000,2424.15],[1795968000,2417.28],[1796040000,2448.42],[1796112000,2495.13],[1796184000,2526.13],[1796256000,2589.69],[1796328000,2523.56],[1796400000,2454.95],[1796472000,2237.97],[1796544000,2282.17],[1796616000,2343.18],[1796688000,2304.75],[1796760000,2344.96],[1796832000,2401.35],[1796904000,2391.17],[1796976000,2289.3],[1797048000,2294.53],[1797120000,2335.1],[1797192000,2343.08],[1797264000,2327.6],[1797336000,2253.31],[1797357600,2252.19],[1797375600,2263.2],[1797393600,2255.3],[1797411600,2252.57],[1797429600,2236.06],[1797447600,2193.09],[1797465600,2218.5],[1797483600,2264.43],[1797501600,2284.99],[1797519600,2319.94],[1797537600,2344.9],[1797555600,2330.21],[1797573600,2322.91],[1797588000,2510.1],[1797606000,2943.2],[1797624000,2992.22],[1797642000,3046.04],[1797660000,3063.94],[1797678000,3070.03],[1797696000,3069.17],[1797714000,3051.41],[1797732000,3053.31],[1797750000,3049.21],[1797768000,3038.88],[1797786000,3051.64],[1797804000,3048.31],[1797822000,3031.39],[1797840000,3030.39],[1797858000,3015.88],[1797862500,3012.27],[1797867000,3006.45],[1797871500,3001.05],[1797876000,2998.92],[1797880500,2996.58],[1797885000,2990.81],[1797889500,2988.08],[1797894000,2988.51],[1797898500,2986.64],[1797903000,2984.09],[1797907500,2984.77],[1797912000,2986.06],[1797916500,2984.98],[1797921000,2970.64],[1797925500,2962.92],[1797930000,2960.65],[1797934500,2961.78],[1797939000,2958.98],[1797943500,2960.17],[1797944670,2960.83]]},"The Nest":{"w":"HbmH…9nSS","del_":"The Nest","apy":6.44,"rw":2.54,"al":[["US Dollar",55.51],["mSol",44.49]],"h":[[1791715500,215.79],[1791967500,284.01],[1792281600,278.03],[1792627200,283.63],[1792972800,275.41],[1793318400,270.94],[1793664000,264.36],[1794009600,261.05],[1794355200,251.66],[1794700800,232.46],[1795046400,237.03],[1795363200,232.36],[1795420800,233.49],[1795478400,237.24],[1795536000,232.58],[1795593600,231.13],[1795651200,231.54],[1795708800,233.53],[1795766400,235.42],[1795824000,235.02],[1795881600,233.53],[1795939200,233.48],[1795996800,234.25],[1796054400,234.25],[1796112000,236.34],[1796169600,236.5],[1796227200,236.5],[1796284800,228.86],[1796342400,231.8],[1796400000,225.31],[1796457600,211.44],[1796515200,210.73],[1796572800,218.71],[1796630400,219.13],[1796688000,216.23],[1796745600,215.56],[1796803200,216.86],[1796860800,219.66],[1796918400,216.17],[1796976000,212.25],[1797033600,211.38],[1797091200,213.03],[1797148800,213.37],[1797206400,213.06],[1797264000,212.93],[1797321600,209.15],[1797350400,209.33],[1797364800,210.06],[1797379200,209.17],[1797393600,209.1],[1797408000,209.44],[1797422400,209.44],[1797436800,207.16],[1797451200,206.17],[1797465600,206.83],[1797480000,208.66],[1797494400,209.74],[1797508800,211.09],[1797523200,212.43],[1797537600,213.42],[1797552000,210.83],[1797566400,209.79],[1797580800,209.79],[1797595200,209.49],[1797609600,209.88],[1797624000,212.6],[1797638400,213.16],[1797652800,215.7],[1797667200,216.54],[1797681600,216.78],[1797696000,216.82],[1797710400,216.72],[1797724800,216.72],[1797739200,216.27],[1797753600,216.27],[1797768000,216.27],[1797782400,217.65],[1797796800,217.65],[1797811200,215.64],[1797825600,215.64],[1797840000,215.64],[1797854400,214.2],[1797860700,213.89],[1797864300,213.44],[1797867900,213.44],[1797871500,213.44],[1797875100,213.44],[1797878700,213.22],[1797882300,213.16],[1797885900,212.49],[1797889500,212.49],[1797893100,212.7],[1797896700,212.75],[1797900300,213.03],[1797903900,213.03],[1797907500,213.03],[1797911100,213.03],[1797914700,213.03],[1797918300,212.63],[1797921900,212.37],[1797925500,212.37],[1797929100,212.37],[1797932700,212.37],[1797936300,212.46],[1797939900,212.46],[1797943500,212.46],[1797944671,212.46]]},"André Kostolany":{"w":"HxS9…z23t","del_":"André Kostolany","apy":6.44,"rw":3.92,"al":[["NVDAx",40.18],["ZEC",15.52],["XAUT",12.43],["Hype",11.61],["LINK",10.44],["xORCA",9.82]],"h":[[1791301500,53.93],[1791469800,93.56],[1791763200,92.61],[1792108800,86.42],[1792454400,84.4],[1792800000,83.99],[1793115900,0],[1793318400,462.04],[1793664000,443.22],[1794009600,443.45],[1794313800,421.55],[1794441600,398.22],[1794787200,366.49],[1795132800,360.63],[1795377600,337.99],[1795435200,341.01],[1795492800,519.3],[1795550400,495.81],[1795608000,485.18],[1795665600,492.94],[1795723200,486.32],[1795780800,505.36],[1795838400,500.41],[1795896000,498.81],[1795953600,493.29],[1796011200,501.82],[1796068800,503.89],[1796126400,525.07],[1796184000,517.23],[1796241600,515.91],[1796299200,491.62],[1796356800,517.33],[1796414400,501.4],[1796472000,464.06],[1796529600,467.86],[1796587200,480.23],[1796644800,475.54],[1796702400,456.99],[1796760000,457.49],[1796817600,456.98],[1796875200,468.72],[1796932800,456.38],[1796990400,443.31],[1797048000,443.01],[1797105600,444.79],[1797163200,446.08],[1797220800,444.74],[1797278400,440.72],[1797336000,429.26],[1797354000,422.7],[1797368400,426.24],[1797382800,422.62],[1797397200,422.19],[1797411600,422.12],[1797426000,421.69],[1797440400,418.86],[1797454800,425.35],[1797469200,428.53],[1797483600,431.55],[1797498000,435.21],[1797512400,439.56],[1797526800,448.84],[1797541200,454.68],[1797555600,452.93],[1797570000,451.64],[1797584400,451.45],[1797598800,450.48],[1797613200,452.46],[1797627600,456.24],[1797642000,462.5],[1797656400,463.87],[1797670800,464.2],[1797685200,464.2],[1797699600,464.09],[1797714000,463.35],[1797728400,463.45],[1797742800,463.31],[1797757200,463.31],[1797771600,463.04],[1797786000,463.65],[1797800400,463.67],[1797814800,462.37],[1797829200,463.43],[1797843600,464.67],[1797858000,466.18],[1797861600,466.06],[1797865200,465.34],[1797868800,462.53],[1797872400,462.04],[1797876000,461.67],[1797879600,461.28],[1797883200,460.94],[1797886800,459.89],[1797890400,459.89],[1797894000,459.86],[1797897600,459.26],[1797901200,459.18],[1797904800,458.76],[1797908400,458.76],[1797912000,458.75],[1797915600,457.27],[1797919200,453.82],[1797922800,453.73],[1797926400,448.91],[1797930000,448.75],[1797933600,448.93],[1797937200,448.36],[1797940800,448.09],[1797944671,447.89]]},"Dies das":{"w":"JD4Z…HW7T","del_":null,"apy":14.51,"rw":0.15,"al":[["QUBT",40.55],["SOL",31.2],["STONK",14.92],["US Dollar",13.33]],"h":[[1792577700,7.09],[1792800000,7.01],[1793145600,7.33],[1793491200,6.89],[1793836800,6.94],[1794182400,5.46],[1794528000,5.22],[1794873600,4.81],[1795219200,4.26],[1795392000,4.35],[1795449600,4.69],[1795507200,4.51],[1795564800,4.26],[1795622400,4.02],[1795680000,4.25],[1795737600,4.27],[1795795200,4.42],[1795852800,4.41],[1795910400,4.39],[1795968000,4.42],[1796025600,4.43],[1796083200,4.55],[1796140800,4.69],[1796198400,4.83],[1796256000,5.02],[1796313600,5.2],[1796371200,5.04],[1796428800,4.57],[1796486400,4.59],[1796544000,4.8],[1796601600,4.84],[1796659200,4.76],[1796716800,4.73],[1796774400,4.81],[1796832000,4.92],[1796889600,5.0],[1796947200,4.78],[1797004800,4.61],[1797062400,4.7],[1797120000,4.79],[1797177600,4.78],[1797235200,4.76],[1797292800,4.59],[1797343200,4.63],[1797357600,4.61],[1797372000,4.62],[1797386400,4.61],[1797400800,4.61],[1797415200,4.59],[1797429600,4.54],[1797444000,4.36],[1797458400,4.4],[1797472800,4.45],[1797487200,4.53],[1797501600,4.55],[1797516000,4.6],[1797530400,4.65],[1797544800,4.73],[1797559200,4.67],[1797573600,4.65],[1797588000,4.65],[1797602400,4.63],[1797616800,4.86],[1797631200,5.01],[1797645600,5.04],[1797660000,5.05],[1797674400,5.06],[1797688800,5.08],[1797703200,5.04],[1797717600,5.02],[1797732000,5.02],[1797746400,5.01],[1797760800,5.0],[1797775200,5.04],[1797789600,5.03],[1797804000,5.02],[1797818400,4.99],[1797832800,4.98],[1797847200,4.95],[1797858900,4.95],[1797862500,4.95],[1797866100,4.93],[1797869700,4.93],[1797873300,4.93],[1797876900,4.91],[1797880500,4.91],[1797884100,4.91],[1797887700,4.9],[1797891300,4.9],[1797894900,4.9],[1797898500,4.9],[1797902100,4.9],[1797905700,4.9],[1797909300,4.9],[1797912900,4.9],[1797916500,4.9],[1797920100,4.87],[1797923700,4.87],[1797927300,4.86],[1797930900,4.86],[1797934500,4.86],[1797938100,4.87],[1797941700,4.87],[1797944695,4.87]]},"HuUy...U37N":{"w":"HuUy…U37N","del_":"Alex Markowitz⭐","apy":9.37,"rw":2.03,"al":[["US Dollar",36.47],["SOL",23.23],["JUP",23.01],["STONK",17.29]],"h":[[1792488600,147.8],[1792627200,155.33],[1792972800,144.96],[1793232000,185.41],[1793577600,167.8],[1793923200,158.69],[1794268800,138.77],[1794614400,134.16],[1794960000,131.43],[1795305600,119.43],[1795406400,122.03],[1795464000,126.14],[1795521600,122.12],[1795579200,118.57],[1795636800,118.77],[1795694400,120.14],[1795752000,123.16],[1795809600,124.16],[1795867200,123.22],[1795924800,121.91],[1795982400,123.37],[1796040000,123.02],[1796097600,124.5],[1796155200,127.15],[1796212800,129.64],[1796270400,137.6],[1796328000,128.47],[1796385600,127.9],[1796443200,112.54],[1796500800,112.88],[1796558400,120.43],[1796616000,120.53],[1796673600,119.0],[1796731200,121.53],[1796788800,120.13],[1796846400,123.5],[1796904000,124.08],[1796961600,119.71],[1797019200,116.43],[1797076800,118.85],[1797134400,122.15],[1797192000,122.03],[1797249600,121.2],[1797307200,115.69],[1797346800,117.16],[1797361200,116.99],[1797375600,116.98],[1797390000,116.61],[1797404400,116.64],[1797418800,115.53],[1797433200,113.58],[1797447600,112.35],[1797462000,113.59],[1797476400,115.65],[1797490800,117.69],[1797505200,118.77],[1797519600,119.96],[1797534000,121.16],[1797548400,121.01],[1797562800,119.59],[1797577200,119.37],[1797591600,119.16],[1797606000,119.12],[1797620400,121.77],[1797634800,124.09],[1797649200,124.99],[1797663600,125.12],[1797678000,125.26],[1797692400,125.26],[1797706800,123.58],[1797721200,123.63],[1797735600,123.63],[1797750000,123.38],[1797764400,123.01],[1797778800,123.65],[1797793200,123.65],[1797807600,122.03],[1797822000,122.03],[1797836400,121.72],[1797850800,120.67],[1797859800,120.29],[1797863400,119.88],[1797867000,119.25],[1797870600,119.25],[1797874200,119.22],[1797877800,119.16],[1797881400,119.05],[1797885000,118.88],[1797888600,118.6],[1797892200,118.6],[1797895800,118.69],[1797899400,118.73],[1797903000,118.51],[1797906600,118.51],[1797910200,118.53],[1797913800,118.53],[1797917400,118.34],[1797921000,118.04],[1797924600,117.81],[1797928200,117.69],[1797931800,117.75],[1797935400,117.75],[1797939000,117.83],[1797942600,117.83],[1797944695,117.83]]},"EHudson":{"w":"9mv1…XRwt","del_":null,"apy":6.62,"rw":0.08,"al":[["SOL",80.0],["US Dollar",20.0]],"h":[[1791720000,11.35],[1792022400,10.92],[1792368000,10.89],[1792713600,10.86],[1793059200,10.62],[1793404800,10.24],[1793750400,9.97],[1794096000,9.7],[1794441600,9.16],[1794787200,8.15],[1795132800,8.25],[1795377600,7.96],[1795435200,8.13],[1795492800,8.08],[1795550400,7.92],[1795608000,7.78],[1795665600,8.02],[1795723200,8.03],[1795780800,8.2],[1795838400,8.11],[1795896000,8.05],[1795953600,8.0],[1796011200,8.1],[1796068800,8.03],[1796126400,8.24],[1796184000,8.18],[1796241600,8.2],[1796299200,7.49],[1796356800,7.82],[1796414400,7.29],[1796472000,6.7],[1796529600,6.96],[1796587200,7.23],[1796644800,7.27],[1796702400,6.97],[1796760000,7.08],[1796817600,7.08],[1796875200,7.12],[1796932800,6.99],[1796990400,6.77],[1797048000,6.77],[1797105600,6.83],[1797163200,6.85],[1797220800,6.79],[1797278400,6.77],[1797336000,6.6],[1797354000,6.6],[1797368400,6.65],[1797382800,6.59],[1797397200,6.61],[1797411600,6.6],[1797426000,6.58],[1797440400,6.45],[1797454800,6.42],[1797469200,6.47],[1797483600,6.57],[1797498000,6.65],[1797512400,6.72],[1797526800,6.79],[1797541200,6.85],[1797555600,6.69],[1797570000,6.62],[1797584400,6.62],[1797598800,6.6],[1797613200,6.72],[1797627600,6.8],[1797642000,6.94],[1797656400,6.98],[1797670800,7.04],[1797685200,7.04],[1797699600,7.04],[1797714000,7.01],[1797728400,7.02],[1797742800,6.99],[1797757200,6.99],[1797771600,6.99],[1797786000,7.07],[1797800400,7.07],[1797814800,6.94],[1797829200,6.94],[1797843600,6.89],[1797858000,6.86],[1797861600,6.85],[1797865200,6.83],[1797868800,6.83],[1797872400,6.83],[1797876000,6.82],[1797879600,6.82],[1797883200,6.81],[1797886800,6.78],[1797890400,6.78],[1797894000,6.8],[1797897600,6.8],[1797901200,6.81],[1797904800,6.81],[1797908400,6.81],[1797912000,6.82],[1797915600,6.82],[1797919200,6.77],[1797922800,6.77],[1797926400,6.75],[1797930000,6.76],[1797933600,6.77],[1797937200,6.78],[1797940800,6.78],[1797944695,6.78]]}},"LOGO":{"SPCX":"data:image/svg+xml;base64,PCEtLSBieSBUcmFkaW5nVmlldyAtLT48c3ZnIHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgdmlld0JveD0iMCAwIDE4IDE4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGZpbGw9InVybCgjYSkiIGQ9Ik0wIDBoMTh2MThIMHoiLz48cGF0aCBkPSJNMTYgNmMtMS4zOS4xMy02LjgyLjg3LTEwLjYgNUg0bC4xNi0uMTZDNC45NCAxMCA4LjQ0IDYuNDcgMTYgNlptLTYuNjEgNWgtMS40bC0xLjIyLS45NC43LS41M0w5LjM5IDExWk01LjQ2IDhsMSAuNzRjLS4yNC4xNS0uNTIuMzItLjc1LjQ5TDQuMDggNy45OWgxLjM4WiIgZmlsbD0iI2ZmZiIvPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iYSIgeDE9IjMuMzUiIHkxPSIzLjEyIiB4Mj0iMjEuOSIgeTI9IjI0LjQzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzFBMUUyMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA2MDYwQSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==","SOL":"data:image/webp;base64,UklGRuQBAABXRUJQVlA4INgBAAAQDACdASpQAFAAPm00lEckIyIhK5qogIANiUAannj9+RppzG3J6mdsj5gP2Z/YD3wNMA3lbylR7JS01MZvBZqKhjTeYXZGESWnnpMp4DgOfgZzHfmA6smFLdZUcyS1jFIaasd3pJL+0QAA/vz4QBF8CObQgoAvKDDQjJcurxWNcUkdx5q3/bnF/xj/Er9rsPuOThhutJH8/LDr779F3InZ2nsk+ICYHvuFa7xW7D5f2PPuraegzinXwZF7RnaMU1CBRVGXkYpjgUeb1HhTv00odL+TvgFa2S7p30De07dtIv76JwXM63mfMhHo4Dco/QRv4SKhjivitJhjFU0y92QZj5Bqb/rq8qVkBaqomyOGhQftBMYkTHY0H3v3yMN5BaUgmviMORbso/jO/luo+knrTfhOe3wup5ub1QvN2MGXB0S1LsHJeG2yxrJp99D0fOoE1VK+nz30nqtH6cp7Mnt0pJwshFI97q2ybH33Cb7/46VsQaqZZ5dLKmfPHtfrIDJHujrr5ZLpftI8szwnVNZ0MSTPIErKdctOiLzmuzj9xcbru1EGuguUy88byfaSxtwGVFV89lOU3z6le4x7mXXhbly+TDp+B+zKZ84+p+RFcpjYAAAAAAAA","QQQx":"data:image/webp;base64,UklGRgAEAABXRUJQVlA4IPQDAACQFwCdASpQAFAAPm0skkakIiGhLhdK2IANiWwBIgfwC2TO9+AdWFUjwn44c/ry34O5uWzXiE9MXzAfx78gOEA/bvrD/QA8uD9jPgh/bL9uvaA1Xpff9N4U3KcfgOEGV3YytWWOv0Ic235L/g//B7g3619WtCE98GZ757iL+aSIkf4IOCcAzk/KVD2MfgzMbLq5oyQpUx+jNX+3WfdTX398/o5ZRqltcmj8kEVOhgo4RL8az9eOzypUg2iTm7ZdFewVoUcpgAD++y5LyA/ybLybLyA1wHLTBzbvg6eyo9NlTZBd6S1TfnhCkvJAVaklQuUL+1DwMaHihRAsVSu24yIUkov2sVDjvadsw/kMJN/g2tNS4HsMQbxAMSwNd45cPPIKo25qzxiHta2i/kO53KEB60xA/xKN4ypNJopaYIwKyV5NwAOdXb40W2Y2sKlHBNuVpdFbJqj0C9sf92HvVbFr/529GypeIaUUm1Gbw6o/qEV9tlcAosPyLuNzK+HJygmleimu9ZhuetUIBCUu+dcnLnUDNIf5xd9+mj9DNYGLubp4oic247TzdyE6CuJf6vdL+AY4HmBdWCzjWyovSgHwsBlHxcgf8RDPUSxUMeVhH9C3uXV5WYJYpDmuf4ePoIy3v4nv/5+qW2RsOOJdzfIRcdlOO7L28eUM5lmyDwO6GXaPlZ+tyDG5aJHc/MHT8JRBS7mKRz5ncyyPVd3+cszK9bKpq/KqAvzuhGKtwA0q9fILw5gmGVBchdG6+hYs/kap8JTwiql6J29R+7lgerSH+jlVdmgN/NTSAJXW7o4Uwv6tGyfHN8bpp51aQS+X3Ag/kOb2Bwkt9j9aMzq+79t9lmW2LEj/GXyS8iQ65b7LKdXFGpVbSkL5+7c4Dd3iYBOY+Q1JUbU/oDa+5tcSF2wnYTCEDVM2teP1+QRSlc+f0lNNqNQrKVlJv25ZnzngXMPAB0P/CqreTOnB8xP19L8OJhkxCH6e5c3r/vOjVxOocxfrLlYoH0oXTza3j9FhjjCe7dkIgWptovivhJoYVf5z2+0T/GIsLnKM/8DQJAYlREYGCYB1qgOyv+i7BCjk5wDUj2k0qEeyJ2/wA73FPq8/XctnGjJFpDzw0GT4ruuJ8afT1f+M32wcfu5rlGfDf5QiIPRm8Ye5o/CXmIuCkz6XZf6GTcY2z3JAug6t3fYXKaf4nHQmysXuoqp5LD/tlhtXpwp2vpIGo2Arq8z9xh9J8rZKHJvu+t2rK6YL3VQETgzc7AAbaxyqCVlaugVmt96oEKY8hZXU80kUdRTjWtf1xCEouO083o/Po8zPKRhN/cN3eO6vznnvaCCRtOO+5AAAAAAA","xORCA":"data:image/webp;base64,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","UNI":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAwXzQxMV80ODYyKSI+CjxjaXJjbGUgY3g9IjMwIiBjeT0iMzAiIHI9IjMwIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjYuMjI1OCAxOC45NTg1QzI1Ljc5MDUgMTguODk2MyAyNS43Njk3IDE4Ljg3NTYgMjUuOTc3IDE4Ljg1NDlDMjYuMzcwOCAxOC43OTI3IDI3LjI4MjkgMTguODc1NiAyNy45MjU0IDE5LjAyMDdDMjkuNDE3OCAxOS4zNzMxIDMwLjc2NTEgMjAuMjg1MSAzMi4xOTUzIDIxLjg4MTFMMzIuNTY4NCAyMi4zMTY0TDMzLjEwNzMgMjIuMjMzNUMzNS40MDgxIDIxLjg2MDQgMzcuNzcxMSAyMi4xNTA2IDM5Ljc0MDIgMjMuMDYyNkM0MC4yNzkxIDIzLjMxMTMgNDEuMTI4OSAyMy44MDg4IDQxLjIzMjYgMjMuOTMzMUM0MS4yNzQgMjMuOTc0NiA0MS4zMzYyIDI0LjI0NDEgNDEuMzc3NyAyNC41MTM1QzQxLjUyMjggMjUuNDg3NyA0MS40NjA2IDI2LjIxMzIgNDEuMTQ5NyAyNi43NzI4QzQwLjk4MzggMjcuMDgzNyA0MC45ODM4IDI3LjE2NjcgNDEuMDg3NSAyNy40MzYxQzQxLjE3MDQgMjcuNjQzNCA0MS40MTkxIDI3Ljc4ODUgNDEuNjQ3MSAyNy43ODg1QzQyLjE0NDYgMjcuNzg4NSA0Mi42NjI4IDI3LjAwMDggNDIuOTExNSAyNS45MDIzTDQzLjAxNTEgMjUuNDY3TDQzLjIwMTcgMjUuNjc0M0M0NC4yNTg4IDI2Ljg1NTcgNDUuMDg3OSAyOC40OTMyIDQ1LjIxMjMgMjkuNjU0TDQ1LjI1MzcgMjkuOTY0OUw0NS4wNjcyIDI5LjY5NTRDNDQuNzU2MyAyOS4yMTg3IDQ0LjQ2NjEgMjguOTA3OCA0NC4wNzIzIDI4LjYzODNDNDMuMzY3NSAyOC4xNjE2IDQyLjYyMTMgMjguMDE2NSA0MC42NTIyIDI3LjkxMjlDMzguODY5NiAyNy44MDkyIDM3Ljg1NCAyNy42NjQxIDM2Ljg1OSAyNy4zMzI1QzM1LjE1OTQgMjYuNzcyOCAzNC4yODg4IDI2LjA0NzQgMzIuMjc4MiAyMy4zNzM1QzMxLjM4NjkgMjIuMTkyIDMwLjgyNzMgMjEuNTQ5NSAzMC4yNjc2IDIxLjAxMDVDMjkuMDQ0NyAxOS44MjkxIDI3LjgyMTggMTkuMjA3MiAyNi4yMjU4IDE4Ljk1ODVaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik00MS42Njg2IDIxLjU5MkM0MS43MSAyMC44MDQzIDQxLjgxMzcgMjAuMjg2MSA0Mi4wNDE3IDE5LjgwOTRDNDIuMTI0NiAxOS42MjI5IDQyLjIwNzUgMTkuNDU3IDQyLjIyODIgMTkuNDU3QzQyLjI0OSAxOS40NTcgNDIuMjA3NSAxOS42MDIxIDQyLjE0NTMgMTkuNzY3OUM0MS45Nzk1IDIwLjIyNCA0MS45NTg4IDIwLjg2NjUgNDIuMDYyNCAyMS41OTJDNDIuMjA3NSAyMi41MjQ3IDQyLjI2OTcgMjIuNjQ5MSA0My4yNjQ2IDIzLjY2NDdDNDMuNzIwNiAyNC4xNDE1IDQ0LjI1OTUgMjQuNzQyNiA0NC40NjY4IDI0Ljk5MTNMNDQuODE5MiAyNS40NDczTDQ0LjQ2NjggMjUuMTE1N0M0NC4wMzE1IDI0LjcwMTEgNDMuMDM2NiAyMy45MTM1IDQyLjgwODYgMjMuODA5OEM0Mi42NjM1IDIzLjcyNjkgNDIuNjQyOCAyMy43MjY5IDQyLjUzOTEgMjMuODMwNkM0Mi40NTYyIDIzLjkxMzUgNDIuNDM1NSAyNC4wMzc4IDQyLjQzNTUgMjQuNjM4OUM0Mi40MTQ4IDI1LjU3MTcgNDIuMjkwNCAyNi4xNTIxIDQxLjk3OTUgMjYuNzUzMkM0MS44MTM3IDI3LjA2NDEgNDEuNzkyOSAyNy4wMDE5IDQxLjkzOCAyNi42NDk1QzQyLjA0MTcgMjYuMzgwMSA0Mi4wNjI0IDI2LjI1NTcgNDIuMDYyNCAyNS4zNjQ0QzQyLjA2MjQgMjMuNTYxMSA0MS44NTUxIDIzLjEyNTggNDAuNTkwNyAyMi40MDA0QzQwLjI3OTggMjIuMjEzOCAzOS43NDA5IDIxLjk0NDMgMzkuNDMgMjEuNzk5M0MzOS4wOTg0IDIxLjY1NDIgMzguODQ5NiAyMS41Mjk4IDM4Ljg3MDMgMjEuNTI5OEMzOC45MTE4IDIxLjQ4ODMgNDAuMTM0NyAyMS44NDA3IDQwLjYxMTUgMjIuMDQ4QzQxLjMzNjkgMjIuMzM4MiA0MS40NjEzIDIyLjM1ODkgNDEuNTQ0MiAyMi4zMzgyQzQxLjYwNjQgMjIuMjc2IDQxLjY0NzkgMjIuMTEwMiA0MS42Njg2IDIxLjU5MloiIGZpbGw9IiNGRjAwN0EiLz4KPHBhdGggZD0iTTI3LjA3NiAyNC42ODA4QzI2LjIwNTUgMjMuNDc4NiAyNS42NDU4IDIxLjYxMzEgMjUuNzcwMiAyMC4yMjQzTDI1LjgxMTYgMTkuNzg5MUwyNi4wMTg5IDE5LjgzMDVDMjYuMzkyIDE5Ljg5MjcgMjcuMDM0NiAyMC4xNDE0IDI3LjM0NTUgMjAuMzI4QzI4LjE3NDYgMjAuODI1NCAyOC41NDc3IDIxLjUwOTUgMjguOTAwMSAyMy4yMDkxQzI5LjAwMzcgMjMuNzA2NiAyOS4xNDg4IDI0LjI4NyAyOS4yMTEgMjQuNDczNUMyOS4zMTQ2IDI0Ljc4NDQgMjkuNzA4NCAyNS41MDk5IDMwLjA0MDEgMjUuOTY1OUMzMC4yNjgxIDI2LjI5NzUgMzAuMTIzIDI2LjQ2MzQgMjkuNjA0OCAyNi40MjE5QzI4LjgxNzEgMjYuMzM5IDI3Ljc2IDI1LjYxMzUgMjcuMDc2IDI0LjY4MDhaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik00MC42MTE2IDMzLjY5NzFDMzYuNTA3NiAzMi4wMzg5IDM1LjA1NjYgMzAuNjA4NyAzNS4wNTY2IDI4LjE4MzZDMzUuMDU2NiAyNy44MzEyIDM1LjA3NzQgMjcuNTQxIDM1LjA3NzQgMjcuNTQxQzM1LjA5ODEgMjcuNTQxIDM1LjI0MzIgMjcuNjY1NCAzNS40Mjk3IDI3LjgxMDVDMzYuMjU4OCAyOC40NzM4IDM3LjE5MTYgMjguNzYzOSAzOS43ODI1IDI5LjEzN0M0MS4yOTU3IDI5LjM2NSA0Mi4xNjYyIDI5LjUzMDkgNDIuOTUzOSAyOS44MDAzQzQ1LjQ2MTkgMzAuNjI5NCA0Ny4wMTY1IDMyLjMyOTEgNDcuMzg5NiAzNC42Mjk5QzQ3LjQ5MzIgMzUuMjkzMiA0Ny40MzEgMzYuNTU3NSA0Ny4yNjUyIDM3LjIyMDhDNDcuMTIwMSAzNy43MzkgNDYuNzA1NiAzOC42OTI1IDQ2LjYwMTkgMzguNzEzMkM0Ni41ODEyIDM4LjcxMzIgNDYuNTM5OCAzOC42MDk2IDQ2LjUzOTggMzguNDQzOEM0Ni40OTgzIDM3LjU3MzIgNDYuMDYzIDM2Ljc0NDEgNDUuMzM3NiAzNi4xMDE1QzQ0LjQ2NyAzNS4zNTUzIDQzLjM0NzcgMzQuNzk1NyA0MC42MTE2IDMzLjY5NzFaIiBmaWxsPSIjRkYwMDdBIi8+CjxwYXRoIGQ9Ik0zNy43MDk2IDM0LjM4MDdDMzcuNjY4MSAzNC4wNjk4IDM3LjU2NDUgMzMuNjc2IDM3LjUwMjMgMzMuNTEwMUwzNy4zOTg3IDMzLjE5OTJMMzcuNTg1MiAzMy40MjcyQzM3Ljg1NDcgMzMuNzM4MSAzOC4wNjIgMzQuMTExMiAzOC4yNDg1IDM0LjYyOTRDMzguMzkzNiAzNS4wMjMzIDM4LjM5MzYgMzUuMTQ3NiAzOC4zOTM2IDM1Ljc5MDJDMzguMzkzNiAzNi40MTIgMzguMzcyOSAzNi41NTcxIDM4LjI0ODUgMzYuOTA5NUMzOC4wNDEyIDM3LjQ2OTEgMzcuNzkyNSAzNy44NjI5IDM3LjM3OCAzOC4yOTgyQzM2LjYzMTggMzkuMDY1MSAzNS42NTc2IDM5LjQ3OTcgMzQuMjY4OCAzOS42NjYyQzM0LjAyMDEgMzkuNjg3IDMzLjMxNTMgMzkuNzQ5MiAzMi42OTM1IDM5Ljc5MDZDMzEuMTM4OSAzOS44NzM1IDMwLjEwMjUgNDAuMDM5MyAyOS4xNjk4IDQwLjM3MUMyOS4wNDU0IDQwLjQxMjQgMjguOTIxMSA0MC40NTM5IDI4LjkwMDMgNDAuNDMzMkMyOC44NTg5IDQwLjM5MTcgMjkuNTAxNCA0MC4wMTg2IDMwLjAxOTYgMzkuNzY5OUMzMC43NDUxIDM5LjQxNzUgMzEuNDkxMyAzOS4yMzEgMzMuMTI4OCAzOC45NDA4QzMzLjkzNzIgMzguODE2NCAzNC43NjYzIDM4LjY1MDYgMzQuOTczNSAzOC41Njc3QzM3LjAyNTYgMzcuOTI1MSAzOC4wNDEyIDM2LjMyOTEgMzcuNzA5NiAzNC4zODA3WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBkPSJNMzkuNTk1OCAzNy43MTc1QzM5LjA1NjggMzYuNTM2IDM4LjkzMjUgMzUuNDE2NyAzOS4yMjI3IDM0LjM1OTZDMzkuMjY0MSAzNC4yNTYgMzkuMzA1NiAzNC4xNTIzIDM5LjM0NyAzNC4xNTIzQzM5LjM4ODUgMzQuMTUyMyAzOS41MTI4IDM0LjIxNDUgMzkuNjM3MiAzNC4yOTc0QzM5Ljg4NTkgMzQuNDYzMyA0MC40MDQxIDM0Ljc1MzQgNDEuNzMwNyAzNS40Nzg5QzQzLjQwOTYgMzYuMzkwOSA0NC4zNjMxIDM3LjA5NTcgNDUuMDI2NCAzNy45MDRDNDUuNjA2OCAzOC42MDg4IDQ1Ljk1OTEgMzkuNDE3MiA0Ni4xMjUgNDAuNDEyMUM0Ni4yMjg2IDQwLjk3MTcgNDYuMTY2NCA0Mi4zMTkgNDYuMDIxMyA0Mi44Nzg3QzQ1LjU2NTMgNDQuNjQwNSA0NC41Mjg5IDQ2LjA1IDQzLjAxNTggNDYuODU4NEM0Mi43ODc4IDQ2Ljk4MjggNDIuNjAxMyA0Ny4wNjU3IDQyLjU4MDUgNDcuMDY1N0M0Mi41NTk4IDQ3LjA2NTcgNDIuNjQyNyA0Ni44NTg0IDQyLjc2NzEgNDYuNjA5N0M0My4yNjQ2IDQ1LjU1MjUgNDMuMzI2NyA0NC41MzY5IDQyLjk1MzYgNDMuMzk2OUM0Mi43MjU2IDQyLjY5MjEgNDIuMjQ4OSA0MS44NDIzIDQxLjI5NTQgNDAuNDEyMUM0MC4xNTU0IDM4Ljc1MzkgMzkuODg1OSAzOC4zMTg2IDM5LjU5NTggMzcuNzE3NVoiIGZpbGw9IiNGRjAwN0EiLz4KPHBhdGggZD0iTTI0LjE1MzEgNDQuMDYwNEMyNS42ODY5IDQyLjc3NTIgMjcuNTczMSA0MS44NjMyIDI5LjMxNDIgNDEuNTczQzMwLjA2MDQgNDEuNDQ4NyAzMS4zMDQxIDQxLjQ5MDEgMzEuOTg4MSA0MS42NzY3QzMzLjA4NjcgNDEuOTY2OSAzNC4wODE2IDQyLjU4ODcgMzQuNTk5OCA0My4zNTU2QzM1LjA5NzMgNDQuMTAxOCAzNS4zMjUzIDQ0Ljc0NDQgMzUuNTUzMyA0Ni4xNzQ2QzM1LjYzNjIgNDYuNzM0MiAzNS43Mzk4IDQ3LjMxNDYgMzUuNzYwNSA0Ny40MzlDMzUuOTI2NCA0OC4xODUyIDM2LjI1OCA0OC43NjU1IDM2LjY3MjYgNDkuMDc2NUMzNy4zMTUxIDQ5LjU1MzIgMzguNDM0NCA0OS41NzM5IDM5LjUzMyA0OS4xNTk0QzM5LjcxOTUgNDkuMDk3MiAzOS44ODUzIDQ5LjAzNSAzOS44ODUzIDQ5LjA1NTdDMzkuOTI2OCA0OS4wOTcyIDM5LjM2NzEgNDkuNDcwMyAzOC45OTQgNDkuNjU2OEMzOC40NzU5IDQ5LjkyNjMgMzguMDYxMyA1MC4wMDkyIDM3LjUwMTcgNTAuMDA5MkMzNi41MDY3IDUwLjAwOTIgMzUuNjU2OSA0OS40OTEgMzQuOTcyOSA0OC40NTQ2QzM0LjgyNzggNDguMjQ3MyAzNC41Mzc2IDQ3LjY0NjIgMzQuMjg4OSA0Ny4wODY2QzMzLjU2MzQgNDUuNDA3NyAzMy4xOTAzIDQ0LjkxMDIgMzIuMzQwNSA0NC4zNTA1QzMxLjU5NDMgNDMuODczOCAzMC42NDA4IDQzLjc3MDIgMjkuOTE1MyA0NC4xMjI1QzI4Ljk2MTkgNDQuNTc4NiAyOC43MTMxIDQ1LjgwMTUgMjkuMzc2NCA0Ni41NDc3QzI5LjY0NTkgNDYuODU4NiAzMC4xNDMzIDQ3LjEwNzMgMzAuNTU3OSA0Ny4xNjk1QzMxLjMyNDggNDcuMjczMSAzMS45ODgxIDQ2LjY3MiAzMS45ODgxIDQ1LjkwNTFDMzEuOTg4MSA0NS40MDc3IDMxLjgwMTYgNDUuMTE3NSAzMS4zMDQxIDQ0Ljg4OTVDMzAuNjQwOCA0NC41OTkzIDI5LjkxNTMgNDQuOTMwOSAyOS45MzYxIDQ1LjU3MzVDMjkuOTM2MSA0NS44NDI5IDMwLjA2MDQgNDYuMDA4OCAzMC4zMjk5IDQ2LjEzMzFDMzAuNDk1NyA0Ni4yMTYgMzAuNDk1NyA0Ni4yMTYgMzAuMzcxMyA0Ni4xOTUzQzI5Ljc3MDIgNDYuMDcwOSAyOS42MjUyIDQ1LjMyNDcgMzAuMTAxOSA0NC44NDhDMzAuNjgyMyA0NC4yNjc2IDMxLjkwNTIgNDQuNTE2NCAzMi4zMTk3IDQ1LjMyNDdDMzIuNDg1NiA0NS42NTY0IDMyLjUwNjMgNDYuMzE5NyAzMi4zNjEyIDQ2LjczNDJDMzIuMDA4OCA0Ny42NDYyIDMxLjAxMzkgNDguMTIzIDI5Ljk5ODIgNDcuODUzNUMyOS4zMTQyIDQ3LjY2NyAyOS4wMjQxIDQ3LjQ4MDQgMjguMTk0OSA0Ni42MzA2QzI2Ljc0NCA0NS4xMzgyIDI2LjE4NDQgNDQuODQ4IDI0LjExMTYgNDQuNTM3MUwyMy43MTc4IDQ0LjQ3NDlMMjQuMTUzMSA0NC4wNjA0WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTEzLjI1MDYgMTAuNzA5NkMxOC4wODAxIDE2LjU3NTYgMjUuNTIxNCAyNS42OTU3IDI1Ljg5NDUgMjYuMTkzMkMyNi4yMDU0IDI2LjYwNzggMjYuMDgxIDI3LjAwMTYgMjUuNTYyOCAyNy4yOTE4QzI1LjI3MjYgMjcuNDU3NiAyNC42NzE1IDI3LjYyMzQgMjQuMzgxMyAyNy42MjM0QzI0LjA0OTcgMjcuNjIzNCAyMy42NTU5IDI3LjQ1NzYgMjMuMzg2NCAyNy4xODgxQzIzLjE5OTkgMjcuMDAxNiAyMi4zOTE1IDI1LjgyMDEgMjAuNTY3NCAyMi45ODA0QzE5LjE3ODcgMjAuODA0IDE3Ljk5NzIgMTkuMDAwNyAxNy45NzY1IDE4Ljk4QzE3Ljg5MzYgMTguOTM4NSAxNy44OTM2IDE4LjkzODUgMjAuNDIyNCAyMy40NTcyQzIyLjAxODQgMjYuMjk2OCAyMi41MzY2IDI3LjMxMjUgMjIuNTM2NiAyNy40MzY5QzIyLjUzNjYgMjcuNzA2MyAyMi40NTM3IDI3Ljg1MTQgMjIuMTIyIDI4LjIyNDVDMjEuNTYyNCAyOC44NDYzIDIxLjMxMzYgMjkuNTUxMSAyMS4xMjcxIDMxLjAyMjdDMjAuOTE5OCAzMi42NjAyIDIwLjM2MDIgMzMuODIxIDE4Ljc2NDEgMzUuNzkwMUMxNy44MzE0IDM2Ljk1MDkgMTcuNjg2MyAzNy4xNTgxIDE3LjQ1ODMgMzcuNjM0OUMxNy4xNjgxIDM4LjIxNTIgMTcuMDg1MiAzOC41NDY5IDE3LjA0MzcgMzkuMjkzMUMxNy4wMDIzIDQwLjA4MDcgMTcuMDg1MiA0MC41NzgyIDE3LjMxMzIgNDEuMzI0NEMxNy41MjA1IDQxLjk4NzcgMTcuNzQ4NSA0Mi40MjI5IDE4LjMwODEgNDMuMjcyOEMxOC43ODQ5IDQ0LjAxOSAxOS4wNzUxIDQ0LjU3ODYgMTkuMDc1MSA0NC43ODU5QzE5LjA3NTEgNDQuOTUxNyAxOS4xMTY1IDQ0Ljk1MTcgMTkuODYyNyA0NC43ODU5QzIxLjY0NTMgNDQuMzcxMyAyMy4xMTY5IDQzLjY2NjYgMjMuOTI1MyA0Mi43OTZDMjQuNDIyOCA0Mi4yNTcxIDI0LjU0NzIgNDEuOTY2OSAyNC41NDcyIDQxLjIyMDdDMjQuNTQ3MiA0MC43NDQgMjQuNTI2NCA0MC42NDA0IDI0LjQwMjEgNDAuMzUwMkMyNC4xOTQ4IDM5Ljg5NDIgMjMuODAxIDM5LjUyMTEgMjIuOTUxMSAzOC45NDA3QzIxLjgzMTggMzguMTczOCAyMS4zNTUxIDM3LjU1MiAyMS4yMzA3IDM2LjcyMjhDMjEuMTI3MSAzNi4wMTgxIDIxLjI1MTUgMzUuNTQxNCAyMS44NzMzIDM0LjIzNTVDMjIuNTE1OCAzMi44ODgyIDIyLjY4MTcgMzIuMzI4NiAyMi43ODUzIDMwLjk2MDZDMjIuODQ3NSAzMC4wOSAyMi45NTExIDI5LjczNzYgMjMuMTk5OSAyOS40NjgyQzIzLjQ2OTMgMjkuMTc4IDIzLjY5NzMgMjkuMDc0MyAyNC4zMzk5IDI4Ljk5MTRDMjUuMzk3IDI4Ljg0NjMgMjYuMDgxIDI4LjU3NjkgMjYuNjE5OSAyOC4wNTg3QzI3LjA5NjcgMjcuNjIzNCAyNy4zMDM5IDI3LjE4ODEgMjcuMzI0NyAyNi41NDU2TDI3LjM0NTQgMjYuMDY4OEwyNy4wNzU5IDI1Ljc3ODZDMjYuMTAxNyAyNC42NTk0IDEyLjYwOCA5LjgxODM2IDEyLjU0NTggOS44MTgzNkMxMi41MjUxIDkuODE4MzYgMTIuODU2OCAxMC4yMTIyIDEzLjI1MDYgMTAuNzA5NlpNMTkuNjE0IDQwLjE4NDRDMTkuODQyIDM5Ljc5MDUgMTkuNzE3NiAzOS4yOTMxIDE5LjM0NDUgMzkuMDQ0M0MxOC45OTIxIDM4LjgxNjMgMTguNDUzMiAzOC45MiAxOC40NTMyIDM5LjIzMDlDMTguNDUzMiAzOS4zMTM4IDE4LjQ5NDcgMzkuMzk2NyAxOC42MTkgMzkuNDM4MkMxOC44MDU2IDM5LjU0MTggMTguODI2MyAzOS42NDU0IDE4LjY4MTIgMzkuODczNEMxOC41MzYxIDQwLjEwMTUgMTguNTM2MSA0MC4zMDg3IDE4LjcyMjcgNDAuNDUzOEMxOS4wMTI5IDQwLjY4MTggMTkuNDA2NyA0MC41NTc1IDE5LjYxNCA0MC4xODQ0WiIgZmlsbD0iI0ZGMDA3QSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTI4LjAwOTIgMjkuMjgxMUMyNy41MTE3IDI5LjQyNjIgMjcuMDM1IDI5Ljk2NTEgMjYuODg5OSAzMC41MDQxQzI2LjgwNyAzMC44MzU3IDI2Ljg0ODUgMzEuNDM2OCAyNi45OTM2IDMxLjYyMzRDMjcuMjIxNiAzMS45MTM1IDI3LjQyODggMzEuOTk2NSAyOC4wMDkyIDMxLjk5NjVDMjkuMTQ5MiAzMS45OTY1IDMwLjEyMzQgMzEuNDk5IDMwLjIyNzEgMzAuODk3OUMzMC4zMzA3IDMwLjQwMDQgMjkuODk1NCAyOS43MTY0IDI5LjI5NDMgMjkuNDA1NUMyOC45ODM0IDI5LjIzOTcgMjguMzQwOCAyOS4xNzc1IDI4LjAwOTIgMjkuMjgxMVpNMjkuMzM1OCAzMC4zMTc1QzI5LjUwMTYgMzAuMDY4OCAyOS40Mzk0IDI5Ljc5OTMgMjkuMTI4NSAyOS42MTI4QzI4LjU2ODkgMjkuMjYwNCAyNy43MTkgMjkuNTUwNiAyNy43MTkgMzAuMDg5NUMyNy43MTkgMzAuMzU5IDI4LjE1NDMgMzAuNjQ5MiAyOC41Njg5IDMwLjY0OTJDMjguODM4MyAzMC42NDkyIDI5LjIxMTQgMzAuNDgzMyAyOS4zMzU4IDMwLjMxNzVaIiBmaWxsPSIjRkYwMDdBIi8+CjwvZz4KPGRlZnM+CjxjbGlwUGF0aCBpZD0iY2xpcDBfNDExXzQ4NjIiPgo8cmVjdCB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIGZpbGw9IndoaXRlIi8+CjwvY2xpcFBhdGg+CjwvZGVmcz4KPC9zdmc+Cg==","ZEC":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjUwMCAyNTAwIj48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6dXJsKCNsaW5lYXItZ3JhZGllbnQpO308L3N0eWxlPjxsaW5lYXJHcmFkaWVudCBpZD0ibGluZWFyLWdyYWRpZW50IiB4MT0iNzgyLjg0IiB5MT0iMTY1LjkxIiB4Mj0iNzk5LjM0IiB5Mj0iMTY1LjkxIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC04MTU2OC4yIDU1MzcyLjA1KSByb3RhdGUoLTQ1KSBzY2FsZSgxMjIuNDEpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjY2Y4NzI0Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZmRjZTU4Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHRpdGxlPno8L3RpdGxlPjxnIGlkPSJMYXllcl8yIiBkYXRhLW5hbWU9IkxheWVyIDIiPjxnIGlkPSJMYXllcl8xLTIiIGRhdGEtbmFtZT0iTGF5ZXIgMSI+PHBhdGggY2xhc3M9ImNscy0xIiBkPSJNMTI2My4wNSwyMjk3LjYxYy01NjkuNiwwLTEwMzQuNTctNDY1LjQzLTEwMzQuNTctMTAzNC41NiwwLTU2OS42LDQ2NS40NC0xMDM0LjU3LDEwMzQuNTctMTAzNC41Nyw1NjkuNiwwLDEwMzQuNTYsNDY1LjQ0LDEwMzQuNTYsMTAzNC41N0MyMjk3LjYxLDE4MzIuNjUsMTgzMi42NSwyMjk3LjYxLDEyNjMuMDUsMjI5Ny42MVoiLz48cGF0aCBkPSJNMTI1MCwyNTAwQzU2Mi41LDI1MDAsMCwxOTM3LjUsMCwxMjUwUzU2Mi41LDAsMTI1MCwwLDI1MDAsNTYyLjUsMjUwMCwxMjUwLDE5MzcuNSwyNTAwLDEyNTAsMjUwMFptMC0yMjIyLjA2Yy01MzQuNTYsMC05NzIuMDYsNDM3LjUtOTcyLjA2LDk3Mi4wNnM0MzcuNSw5NzIuMDYsOTcyLjA2LDk3Mi4wNiw5NzIuMDYtNDM3LjUsOTcyLjA2LTk3Mi4wNlMxNzg0LjU2LDI3Ny45NCwxMjUwLDI3Ny45NFoiLz48cGF0aCBkPSJNMTIyMS4wNSwxNTg4LjU5aDU0MS42N3YyNzAuODRoLTMxOS42djIyOS4xNkgxMTY1LjE4VjE4NjYuNTNIODMxLjg1YzAtOTAuNDQtMTMuNzMtMTgwLjQsNy4xLTI2My43Myw3LjEtNDEuNjcsNTUuNC04My4zNCw5MC40My0xMjUsMTA0LjE3LTEyNSwyMDguMzQtMjUwLDMxOS42MS0zNzUsNDEuNjYtNDguNzcsODMuMzMtOTAuNDQsMTMyLjEtMTQ1LjgzSDg2MC4yNlY2ODYuMTNoMzA1LjM5VjQ1N2gyNzAuODRWNjc5aDMzMy4zM2MwLDkwLjQzLDEzLjczLDE4MC40LTcuMSwyNjMuNzMtNy4xLDQxLjY3LTU1LjQsODMuMzMtOTAuNDQsMTI1LTEwNC4xNiwxMjUtMjA4LjMzLDI1MC0zMTkuNiwzNzVDMTMxMSwxNDkxLjUzLDEyNjkuMzUsMTUzOS44MiwxMjIxLjA1LDE1ODguNTlaIi8+PC9nPjwvZz48L3N2Zz4=","SPYx":"data:image/webp;base64,UklGRvoDAABXRUJQVlA4IO4DAACwFwCdASpQAFAAPm0skkWkIqGYXE2oQAbEtgCDALK6Yn670/mTeq/jn7O9u/un4W5SGiPPVbs9Q/3K+oj/pP5z1nfxm9hX7TfrX78fSAfzfqCfQA8t/9qvg8/bD9hfZzu6T7NZCvt4iOxkE288wPzx6i6JahbREv1ZEBa672nJjABZkn5hTW//DN9VVt74GmkY1m891bj8TTNxdXAShY8gaO/vb7dWB/860cFMunzhUsM0+1PYo9yHzip2Sncrv0SMRFpIiaQA/vm+F6NH9Gj+jR/Ro+KhOzo3Rr5eG/ozXaXcZrAKgJuWXgucQSpBMSCCvv4VAGqci+6KNLZolwRKsVbn428YgD4QxgexGWo+YhpHIZ57iylKabqPbtBubHxDK0z9HLWhhL3hcxYVls9vyPpahvVdSd+L//RZq/6hrsGhyK8grnvFy4sc2dQR91A9UutaXNWn9nT7im11xIAAKiv2bh16sXCXenaE/Onrbt6WVLtUWT9STYUo15o85Mk2FJGCqtN9Bpp93y527a5/1UrCh458NWy+IhyC7ETppuig016wwZz0bKP6yr/67fw17TH0APSyLjtMgixosWz/KWcTTnZt5CQf7GEMAuf36aHnY34378qNHTYPEh/lnZsNbDrrXTWs8JgeOwv9onnLIBfbQKTPlYFVZrPyB1gVqda0OlldSr0qxI9yU99/CjlKqC1vH4ZIyFFwrPwfYlQ/SStEi/eRCp5dKPehSr2xu0sc+EkTJBOXoDqVPqxdULPPxw4BuQzvVvAYAfaijIrz0WPOHBuz9+g+PPxrIBbfBeqmVr+feZXMgT8VO8Bp7jIJJ6AEGcCUtbOhuST2eaUSR4/c+e8kIIRT2U2mknEyimhAmVftolDroGFt40NW3p2VM/ylmowkBBP/PE0S8dt2Cy06sY0h7fc0Lod8GGrsa8jH5z3CgRJP1rlzFFOeM2xOhueodC6WjmrkUrQKdMMdjoj3NvifjynN+doevwA/d7rkj/l7p9puXNW/ycb+XrbIF/f3HriM+i6+3EgmHGckoIyTP07yrZ+lIyLDM/4s79i8Ft/oOrMhAeCF3/xcuhB9ihp9Ck7LpVRklyRwSvhSeZ8slL34wXN2JXLqX/f5p5DeoyXWqeBVVEcUVrON4o3kvnHJfmmbKVvVMzdv2GiwFCIrKUwLyAv4Ch5JsqfslnehdVZeJ8UgIW5sIpTF1uDke+HmX4Tw7wVULdzGnine9129PdBmBPG5oVPvBQQeV9VW70/2rGn3r653AtM4Gv1AGBzD8XzA2SQF5rr0+dsK1AgZxLsCAxOD10oTKkijQXvrLuIQhN4DhuUAAAAA","US Dollar":"data:image/webp;base64,UklGRtAIAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSAICAAABkAPZtmlb+9mZbdu2nb7vn/2f2bZt27ZtK7Rt87xVdXn22rPqpxEByZEkRZL50OKt8AlCMqfw2t5rzt1588HQs9sHp3fK8RQK82mceu61Rlb6eWd7rzRHJVxrVz4hvf28PCSWnV+v620k1cctlXacvIY8JPm0o7U2XBy73iWetC2JPDIOEV8fh7nLs+vxnlg7mSbLcw1x96a9nPgLxN+f0fYSch+SkpY461b+jBS13kOnvNekrLVOuiQ9JoUtsNPB9xYpbYiOCXErqfWrxarBpLrnEVYUfVWO9jpY5H6RAOpmUX9C8CLYgvA3EGihBXMIw7d0M3GfQdBaM9MIxddE0zXvOQyaaqI74XjkaWB/Cgi1M0j4jmSLQS9C8tJP2O6GQvXC5xGW8aLyH5bj9n0JyyOfFWC+Z54DQ6330PT+hGbiXzTzCc3i/y+8X8H7R3jjCG+c481DePMk3jwOt87grYN46zTcPgJvn4O3D4PbJ+LtY+H22XjnALhzCt45Cu6ch3cOhTsnw53j4e4Z8O5B4O5p4O6R4O654O7h4O4JJbPr8Z7XyTQhX8YhRh+HuQuOHLveZaJtSRRceQ15yPHpaK2NYMyv1/U2yf+zpdJOMOdau/KJbj8vD4kVSvJpnHrutWb1Z3e290pzFOpyCq/tvebcnTcfDD27fXB6pxxPIZkAVlA4IKgGAADwGwCdASpQAFAAPm0qkUWkIiGXDRZIQAbEtgCDAP8dWgnZ9r8r8xiqv2D8b+wfn68A/uPnC8u/8npC+YB+qPmAeoDzAefR6BPtN+AD+qf87rBPQA8uH2Qf3M/dT2nrwr5gO4FDXm5aEexva63YmBulox4eiRnherfYK6UaUmctLPLnegI6Y+uhAbDl+LapPn3tMINjFSVi/JMavH4DRslR8873HuUi+INjw66lkcbIHx4dxu3qmmDBNdGNOX1RYuFMDJiSpAxR8UVa8m7sNh+zqwlkVo1LWqaXZa+D57DAx1q5TegCEAAAAP72UH/943//cL//+4ig1qyx/FPOlHnt2SlfpVxkOisClLx4kwn8PLc0KwaaLxaO6/+nEY3etGd5sjOlwEM59mxopatYZSkttTgtsXHBeTHtbEYUxgdA6E335FO/8Ztlr7HKlJya1Rcv+eJ+9dX1sP/8xYwb/+O3+0Lb4Y7Z/kQqQ6Y5BB24sOHLy+WKaPnyMrnCRjwDyIa2etNtEkY3zXcZt+AI2EGonTq3KASeI/8/f1RfklPFMl7+SefP3ENIuiEscXqQ7eYCmZB91RLf2oAK89MEPhJu+tZrs/RjrmDrj9OP4Ik0mRCgTDJbeQU2uvhrPTEsx654c7dffofrfq4lMAX/Q4xAJ2Eb7g9EgcEZiIigay3tgCqLlUva4mKsRLfskCjuw5x0I47QHb5g8aZxhZL8sJuRb3V6fURnpBZWleddHs9doWXQA3PCAV81fTaLfbNinr7wmtkosqwTsVe2yxHv/YIBtGUTonayLRlqaRsiXLaX6vOmjaaDngmc9sXwIIP6fupt/9UqVvF3IrkX5uGl9L3FGX1C3jNQbEeoRDqEd0A7EZl4NytD6PzYTfLJoyN8WatKKueNuxLWSMzGgJm82a1LXrjZx6FrHhkCwZq6zHAsuvAMKBoGBaz1nju7l/Jj7/yiqpH8QwCbBh27fTSZTVRLIFI8tKZOT78xcBmfQvT/JzEKeSvjmtlej+Zpjaq8YoaW0n7GDcL8Ex5gVdJO1D6M+lFanF3kN8DUl5n5ZcPytqfW+NTGYd3T1eGXN/x3wCQvPEu0ZN68+RGMH3UbTXvr+/Hl6sAL4+TulHXRbs+f3n6q2Vj3YQ/ZIvDMAW8VJN/Rtxmzt8W3lVu9LT/LysCvsa+pT0cPy/JgAj5rHYN//f7GMoGMceWCRxaQNvyoQPs7pA/69mMVbON3AfNIC/aZ0l7aJshzqG8/En4mkPuHMX6OZG0ZIRlkiv5lj335rzy9ns6EcCs6qVg4LoREVkrJD79nrVFxJkMqWk4T+UeeVNtPm/x8G+PYWZKb/3oLnDPrCySfnPCSGH5U07G7A+x0rQcBYusXFoMbhffQo/ScKv6P5h5gXo6Zd7pM8YtBVIMXmqX+1LJOiozTSWmldhj7Wbcv7hb+fLhlBBGPRe+eXGq25vGV6E1Ag0ELa43y6GlIh3dKoQEdOUBd6VsJqJtaJLTYpTaej0Jt4ED1lYaq/HH/qeUpqb0DNyd9oC8BPSHoP6LJnzf8JuHoYCSBbZvNP+rD7h1k4xmo4vDNjjjpJuZyc2qjlFER2TRp2tDbwwhdHUrdbitUf7Mnyb5FgeI2RxjHEeEKrHV30bZk3Kt72e9BiUURfYMEcc+iRv4lPEahxzy8l3kzrbXy6a8GUNwZm+u9ZZAcVuWyGYIe2LnK9Lgd+6pvJcmQJHaYotjus2tH1IXQ6/KQDpY2wXKDPooX/zTu+avivo/tE81vlEQs8GBVNJgDAd1lnX+0/x0qxmbz4H8bGLMGTaFlGPhgNlzZH0pGMJoVsQqWvyjKiXgZZ5JbqSIoF4ESq/oP98uIbqAvxbYwTLKtkrIbMiv6bYANVpmNWIG8zdkict5KXso7AZS9hOyWyUa5ytLReo9lO3Vk0ngAxDm56rQw9OGitGwhHyPmDt1Cgc/sDVO75+MmoS888LFR4PNX0dkEgYu/+iv//r3//0+l//r8ueDxNZc3J/BcNWQSK1PmYBl/l7xmW3MXg4GAdtWqctrkofukyxkMQfdRabBRdjxuk2eK1bKcNQyB8WPhSM9HQJnE7qRb43UdEuPx5I+U3/M4TFuIYjb/7uUzYgXaalPCZVhFBgcWv8fwqCjrXbKvuwh5qXcGgbmsnfa4leHbdYI51iJrtRiJPc1OrOfyZQben121mUEWBO+AJeY7pNIrd+lgB2zas7zaZt0CRwE6e6wXYAI/icG0tI/vpGav3mcD045v2iT9jIMPYLegAAA=","AAVE":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU0IiBoZWlnaHQ9IjI1NCIgdmlld0JveD0iMCAwIDI1NCAyNTQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjEyNyIgY3k9IjEyNyIgcj0iMTI3IiBmaWxsPSIjOTM5MUY3IiBzdHlsZT0iZmlsbDojOTM5MUY3O2ZpbGw6Y29sb3IoZGlzcGxheS1wMyAwLjU3NjUgMC41Njg2IDAuOTY4Nik7ZmlsbC1vcGFjaXR5OjE7Ii8+CjxwYXRoIGQ9Ik0xMDMuMzkgMTMzLjE5NEMxMTQuMjggMTMxLjQyNiAxMjEuNjc1IDEyMS4xNjQgMTE5LjkwOCAxMTAuMjc0QzExOC4xNCA5OS4zODM4IDEwNy44NzggOTEuOTg4NSA5Ni45ODgyIDkzLjc1NjJDODYuMDk3OSA5NS41MjQgNzguNzAyNiAxMDUuNzg1IDgwLjQ3MDMgMTE2LjY3NkM4Mi4yMzgxIDEyNy41NjYgOTIuNDk5NCAxMzQuOTYxIDEwMy4zOSAxMzMuMTk0WiIgZmlsbD0id2hpdGUiIHN0eWxlPSJmaWxsOndoaXRlO2ZpbGwtb3BhY2l0eToxOyIvPgo8cGF0aCBkPSJNMTU1LjYwMyAxMzMuMTk0QzE2Ni40OTMgMTMxLjQyNiAxNzMuODg4IDEyMS4xNjQgMTcyLjEyIDExMC4yNzRDMTcwLjM1MyA5OS4zODM4IDE2MC4wOTEgOTEuOTg4NSAxNDkuMjAxIDkzLjc1NjJDMTM4LjMxMSA5NS41MjQgMTMwLjkxNSAxMDUuNzg1IDEzMi42ODMgMTE2LjY3NkMxMzQuNDUxIDEyNy41NjYgMTQ0LjcxMiAxMzQuOTYxIDE1NS42MDMgMTMzLjE5NFoiIGZpbGw9IndoaXRlIiBzdHlsZT0iZmlsbDp3aGl0ZTtmaWxsLW9wYWNpdHk6MTsiLz4KPHBhdGggZD0iTTEyNi4yNjIgMzEuMDExN0M3Mi4wMjA2IDMxLjAxMTcgMjguMDQ0NCA3NS44MjU2IDI4LjA1ODYgMTMxLjA4OUg1My4xNDY2QzUzLjE0NjYgODkuNjczNSA4NS42MjI0IDU2LjA5NSAxMjYuMjYyIDU2LjA5NUMxNjYuOTAyIDU2LjA5NSAxOTkuMzc4IDg5LjY3MzUgMTk5LjM3OCAxMzEuMDg5SDIyNC40NjZDMjI0LjQ3NSA3NS44MjU2IDE4MC40OTkgMzEuMDExNyAxMjYuMjYyIDMxLjAxMTdaIiBmaWxsPSJ3aGl0ZSIgc3R5bGU9ImZpbGw6d2hpdGU7ZmlsbC1vcGFjaXR5OjE7Ii8+Cjwvc3ZnPgo=","mSol":"data:image/webp;base64,UklGRvoEAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSAUCAAABCjm2tSluVINmZowtOl7JcDtj2AHbqbwIaQXGiGI5lCNmZsbQkVjdXfWfib/6KyImAC7neK3gXPTk5SOmYTg6F7Q8OULdeiu0+haz/bpq2uqVKPw1eR9z3IALZasZ2NQuY6BWporRcy3hxbiR5UvHfkzS/c4vUngXYhLP+yTof4hJjT63isJa+hC70hTRCqLZBf9WTMntgGOtJzFF2TjkZ60sw5HmnZjC200OFC1rpSNsL6wVh61erXyfDc+Tek8tWX1dihFovmbTESOxPYvyQxpMeaZxTeRIhporKi6r0g3EyESa/G06GCk/NKFImaRkSgC1D5SgVsDSpDIQosUgZ40WzvG808IeSxPLE9QEZ6kxK9TghBp+ocZ8UAP93wtqYKgxTA2vUINZakyQmgmLGva808KenDVaOEeEaDGARQsDtQ+UoFYAU5RMCgA/KEFK/jYdjBQM0AGRtuqSiquadBihYhwZyw9pOCjPhHYaOpDl1yUKFr9mg5Yn9Z48yL5PvV7YDasGYbsootYy20PTtko7zcJJ/4k6DOFsK6vCBk4HttXYCsD55ogKaBJuFoXlQ7Fwuf9BLhjhvm9epgWvkPFL574s+x1fIGnF+IUM56NGSFw7sOkWBmqE5IW/Ju+dM+BCoWJ9W2j11d7bqrHqhbo5His4Fz15+YhpGI7OBS1vjnAZAFZQOCDOAgAAMBEAnQEqUABQAD5hKJBFpD+hnCw1VfgGBKa3JaK+Ld2ce22/mA88/z498z3o//S3YBJiuwGYDElkV80/31HuCQ8kTl/LiOFDrPvdaIZNKE54JROG6xjx24LEJmfKv6BzYiC/1Sa6rLu6bYqWyobzhKEbPas9dh2disiV0xo3KlywrWmk4k+eEdSrVhWsPb/6iAAA/veL//9KD//pLL//0bZsAr2bUK/aKV+1WaxlNf9yGWwNcbKVE+yPyY98MQfiNEjnLDorKj0/cDGbQnY2WtHk4ZI4zWnS7kB/GrnlUWm85P8JxkHSNH3bYP1gf0BTdzCUSfLUcu3+j3QaboxuTOe/xXsvXVekeet+7gz1W0qluuab5RJkHbj4k2Ce2HAxbgd6zcD03kSg3utuejZMsMHtrhkb86GUTGc4mComy3+DguiP44LLJAyePBwqM3nKHcfllvFm1J/dAbRfUNp28V8Cx25rDJlqxURY6A94vPt2STkpuBAIRt0TFX32qlTRegc131pRSalq2ihapGPPh6UeiUKVdJ/xGgTDbdKjwCA3jrYmH4k2+Nu8TP69v9qcjMHPKbi+c0pPTNJOnYsjhqFjCTceAQB57y2rVwlBAupapTyBUgcWZvsmpKTgRh0kc2Q5/OzOSLP1a3/UNWeIF0PrSamwuywo2yOGOL/gfsb2V68dA27YSPY7I4sc60Z7sSMbq150+udl4o5rOKE+msU4pNUiXiIufRsNEHIPke5zttz3kdJcy7/JTv06S7TNNPglNljBk0XEzg1pSC25dxxv3X9x6x2P8fSa2kDl7TAmvYC27z15KgNXcHTYfwDucnbE4IX16vPxcejqVjX85fp+/w9Ydly8tNP+TOnVhX/3Y1X/t+UkLtE/20wdBH1EJgU9DFENOHCVp8QhuT/1AsmF0Lql2o5/8NL//0Un/+iPf//Q56AoxWhwOemAAA==","wETH":"data:image/webp;base64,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","STONK":"data:image/webp;base64,UklGRtoBAABXRUJQVlA4IM4BAAAQCgCdASpQAFAAPm0wlkekIqIhJnZrMIANiWcA1X8ty6KIIEO31U6ESkcfaSA1TbAzG8xLRrxoOC1tuzyBjHPcanpoaMMGP95mkwfHpAbc+7izVezZcP1mAAD+8U2v/V352/U97H//Ngf+3n/gj2lADJ8JP5wrujmh+tk7xBQEXKLcGhuXD6/a+eYzBafMcibCYi4d1qlVNwnm6/a5O5rdwjid8fvVT0A/0Y/OVbArzi0EQhNd0+Muq5eRY9Ob/3ojFCA+WzmrG65zwszMYNerOCvJi56/u+f3zQbCRRrpGgJqsCefAEzImdtQLdjxeYnjmZaxcwAvO+bHPpfmmW4pVwlpZhQxhnW2zxr2W/XD0rtchIjk2kQpQD+THw5nR2C6LTe6B79PIRqcgtiASPSFhiUfiEiA7dcWgigGtB0OkfzjePoJuIduQ6S0MFeheiBjQ+zvEMCijG10kYkvVfdJr5i0vFVDS+XVd5sTOtSE9GwE7PVmCKA1R0/Rn/5hjDz5rxOp2VVG8K9bfQLgOcgC3JHjkIpkQEDf1l8lSPrUOC7Mxqu6/LlC1XI9GQMmt9Pu1XUeoxOHM5N1/gFm0bHU0IFN4Ah4D8/4gAAAAAA=","JUP":"data:image/webp;base64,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","Hype":"data:image/webp;base64,UklGRigEAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSIkCAAABkIRtkyFJ0Vjbtm3btm3be9pnTmvbtnGyObZte9pTseipjKiq0+4lIiYA/mOt3Gfx5rUTWhi1ov6BCPzb5LqjniaMj0aZ8TvLqG9eAcr/1F5tY00omjhSXS0TUTx7tJpKvELK1G4qWou0ftVUUy+RCC+p5jhS28eopE0OGf4sKatan3Fje1ZSxBVknC2j27UEO6I1+lRbvvb5HN9LONNty8UiMzbpuS4jZ+EgZ7tR9tlSPO3zWfCCk3mSPLxkZLmKvDGVAKBeIoru5ehuYpJGAsABFC5cTqd/gdz7AGoliWHeALKphWyfDLAEKSMbE9UMRfakurpnJPipIonuOvIX9q8VT4OPSlNsQyWuGSIR4d3yYstsiji+HclfNREovsuGinx6nQ7jlpWW0/slKvTHRwZEj22dqhjBULHFohdWVGpYCAuiPcr9m1uYCRWclsqkwgKT1jgkrdFgu9bY8rQmN1FrEgO0Jui91ny+yZT7/e7pcw9ccxX0wIUlZGuz4gAAJZqucVPMgakMtgPVQGaZVakKWdomnyxjOgi2c1WEo1c5f6qMESBc87MS4mrBDSLzJCCs7aWA93pYQLQNSDuk8O0GaJhFcsdAA3MLuaQRAPCYIrQmUF/jiqsMAOMJrCOBvG4M01UAgJI/xPYD40Km0X/BGIfI13IcxV6y+JZxorskkNwWWLvkc6wH51W+yCoYB8wHGSIqFwF1PsoomAfc1cPoVoPM8nvTnQWNAP7pEtXX0nIAmm154Or1dHUVUKDuFlFeTxA2GEGhdSNpNoKKh5soTunUBGsksUslQd07CgWkQ8VB7SuyZUXNBg3s9sxWRNy+uqCN3V2eunq8OTurBmhoiZJ6+OcdAFZQOCB4AQAAcAkAnQEqUABQAD5pMJFFpCOhmFsWAEAGhLMG37K8z7f0nemtzDbAeYDoAbwBz7fsSBGRTqENBbB+EM520R9ZJBADDUEvDFdKhdRucGdQhvFR9VuAAP79bkgffN3v//7EeiPAgcx3c+c0TjP4OKQB8SrfzdZpYA0fR/70wGHWBRD78TLnDkLStrw8lde8O6PXTWauTe83swyinAfAaB2rY17J38mGMivx8oEXTv5MIKP/6i3MgSytwDv/83rmvjwsbTgvn5V4uM4mRfLWPPqfAfJel2jAbLbk8KNt99Gd9SsC+NaOzKObFqVn8uRlQAlpC8Fn0bI3PlhYPoL1xCHC0u45v9SGe4dmiiHpL25H+/+8OLx4G//jnAu4AHp4RpzYqaZU0l5dBBCkYA/Evji9akb/hQ7lSSActw6WXL1gzH47/+DX/qyw5GCZ8vHr/w0r3iMAosf//SBmEfm/yvlV9J3dkSniW8qAl1kQQrl/ufBufqOTxGgAAA==","BTC":"data:image/webp;base64,UklGRlYIAABXRUJQVlA4WAoAAAAQAAAATwAATwAAQUxQSLMCAAABkGjbtulIJ07btm3btm3btm3btm2WbduuSlLKaTzf8wERMQGgREOJyrXr169btXReYN9Yc/j6y29t3P2DggI87T/e3jGpUX6Gyg8+YJ+ai2JN3hcm11GzoO94wi0XpQ6+P6qw0oqMeW9BWa2eK6spST/yey7K77umhGLavMhFZbpPNCqiwOYYVGz2nToKaPkBFR08QSXX8DBUuGlHPln0a02o/AelZDDsykEW31SSzHgCGf1RUSLNbisr+K6sNKutyO7jAlIMzUCW96vENQtBprOmi8r/HhmPqi9CtQGZf5lPWItY9rLnCdI9RgLDKgkZmE0B7heQ/wOSGNWYb7CFBjzAo3mGREZV5GqaQQUu4dqDZH4t+F9RWzpSO/zXPYMO3PzfeiT0ixZA+56SlGoApaIpsQ4H6JJDCe4EmIOk3lfDQVp+FoE7tHhVz/uRlshmxX7TktyhnBMtph6V3Gix9K/sTky/8s60mHqVsKElpWO+z7REtVA9pMW7Bhyl5XcxWEzLAzX0yiVlN0DFeEqsowF03ylJqw0AOyn5pQeAfpmE7AYAKONKh6n7f3CcDttiHO0sZGwATv1HKlKqc8HYbCLMI3iK/iICI1tywbhcIvBbfi7jBypwFhd0SaHCpjiXZh8VloFcUNSWCDzFA51jiXDmg+lZNKQI0OynIVcA5L1ADRS6R0GKIChymQAnYVDwOHunRIBmURJjloFiAPq6sWVTXBxUOGdiaRZIqR3mwM63/JIAFF3qxUhkS5C88nIPq0xxmVKkjQQ5C495GCZd8tcllUZEiIsYCTJr6s+6GZIlLifh/fq2BQCg5Wcxn1uCAlXF2i04/trWNzw+KSUhKtD509X1AyppgbvATBszn9lmZgFQrL5EzSZtOnRs16Ju+XwgssTAk44pVmuK08mBJYAXAFZQOCB8BQAAEBwAnQEqUABQAD5tMJJGJCMiISuTnXiADYlsALO52n6r+MHX6Tl6Z+V/4V/MrUn63/Mv1Jxops/TL3v/l/dj2jfuw9wj9Mv9l1FvMR+u/7de0B6pvQA/rn+q6w70C/2W9V7/h/uJ8G/7g/tl8Af6+f//OMPkA8psc2Msu1lt6RdnjePegAjCrEU25vPuiuriBAdFa7U5u5UENj3U4hi/RSiWIjTMd1R2+kN7dKD7JFPmaImr7eLmdvzQKOwUjzQOVxkwfPYx+yZgqdJt1VTulCiHZGD6T0xZfK8Fi7N6YRyb3S5lcdCTgAAA/scT/6BxQQv15FLFFICzpe9n/jNZJwKX/Rk4sl/1r+K2LxSATAQJZg4K04oCXRxf/02GnLSIpDT1C8cXDaueVPqARFPAAlHqkJdeFCdDkV6V4x877E6DKNw+q8ebgSoEt86mFNgnAX0X4j8VMQc1oZ+5ZYaONOkOai0GyumwAjxLhhh3QetQ3+DvikHwwqLunP95f0jaS2VaUnc6snuLRc621OE1zOVw+xaXFM9UYL3kKc+NnQmqOKJ5XoC2DMSFClulouR9ClnfwZDIZYcyi5bv+MmOdRmWSUp6tQgcgLhhzfyv9dbgzQ+2pKYEli410X1OMhm3HLsIHc5b/tQhzag/+XGlphjYeWcZI2+CUurzzoAAi2wupM1Vb53MpUouw/vcOSrNcVlpZ8ZqQkVdSsdXg/8nmbknFDUJlaivheycJZMZS1dWtop4wpqbPc9/FwxrCorUuOph56XgS0KHAZkpMrb5vf1vi0aLuDXSh3aC0RFHiSXh0DboL4Z3uS6Tuph10Fx9Af9oJBp5IqJQyUMXZdDK8xVK6vDGm/VqsNEmN4fvmx7N41XVIGcliSEN+BfEtUDQNJpqwshJt38TOVVc6FxAt+t39x+knCk8K3JYF2Gxmur9OjtV7OlQqq0dg+YTQA8ad0aapGHMfG6PlOuqkiLGR80x7jnyxUEM561rLaG3uhNOe+8wi49QRIlrnCbpH5pSeFiVxU+AFr5lD7KjOAwKUU0S2UxRQ0scQmH6ku+HFqMjFEMbDB+oZ+BYxyWKBHH7tYse8+7Q/A/FVmh9iDvWhLfCSQzGnbNFYJ0beW/13awWYat7KcDGSDeLBPiTQpI41rh6rGqn5A3GFSWeMkSofayV+Y/ca5YH3SeA9oWMGAV4apfQ4aSJjcq0F8XUtrgwQYlvcLwjbR9x0Q/ivCw5yLPsdf1WnPz9klGun4kKvKhLS+PBqOXx9EmasOC6bwJPLvl8GY12v5wlQu5O/b6pnh2l6FrnuwzfJ55OmDxf4SnQ1eTpyXrKE3/ORgJbfPJ40bs1V9PA5UGhLTP/kPeHHXsH/OSRT1QrvhhUpqkLefag/OWNPM+qWbGLLSncV52luL3Qt+ZnB8fguRuKhJBaI17v2bqe3V8Rw1ukCQJUCc5DAQn99yx7EMOaDzTRwAvI9XAhXb7b5CFCeMB8d058wNy6ovaKngeqbWFrb0auzhbTCoaI5G95PjYNxzSKRqbOLEr8vUzp5ywv/HK1U7YQgGMyNH0AZop4Pac0lhWo7nVmrFQ/7s5KoSmXrbXEngU/N79yEFaet3iStT7/Ikhz/dmbfWqGJVf7Aaazpk5Sr3Xg0R0fC6BDrutxGnb38+elZlGQVIm14g6peBd77Pg2U/a8BWHlhYzmqWwKv+BsAhKxVxUzPDdQvR2NDd/pdJakvklkTAavSwl73UkPbBiEXXr6Yw+DUoPu6aIQJRU6weGwBT4K1RkYycI0nuDuf//GlGx2Z8U9DVkwyUdTET8yRqF+xaedBEIkGfAJG3s+pyR8W+JWWR0kQJhE9bdwWkaZNoau8sRQeuM4wAAA","NVDAx":"data:image/webp;base64,UklGRtoDAABXRUJQVlA4IM4DAABQFACdASpQAFAAPm0qkkakIiGhLhLuQIANiWgAxRHh2/5gfjOXf55kBbq6YzxKelH5if1P6nvoMf3PqHvQA8r72V/2d9Iu5yY/2qrvxlxsANJAzojviFGWhuizAtaf/w8eRuZecNmbdxC02BLzcY7HKqSNLQFHBncarIdi3zsy0bMn9pMHvx6tPxuyZYr//WmI5l6iBUcLDfO7kIbxiwKGwM1ooACO88qXlAAA/uJGv93m/7eb/t5vxe9BXidhBLblLskxgkq6cSySdH2viODIOYCYlAFTROvTSZWdgaewC3KSusbjs+NaA/kncLfv/pS5vvzflPSpO6rIlYCeOzFWOWpDel5AhzOEvozNJULPI/9gc0n22Bhj0UN492uWSx3i9HBnwwGP7FkAu7p5G3kRgsMIY+14taLeX/R7B5HXKYJVKBjHr2gVzxG23hSSvc0xYhrRxXGHT3pvxTR05tWidVZzTcOOYBthvn3OO2h3MjeidLJ3WRf3/wBd7ms0s+/4ouD/bLzHjXa1oJQj6TdhqvffbRXcLnlFJwpYNrIElg83jMAhJx7edoax+d5CqGguovsBjjQq5Jj/rI63GcbNVEQyYnWgLjmv2T7dgCXM0Yg9kVPz24qLtoLwgClaMrAn698jqZGVU1KDWNG8OGdtaDO5240x3P2cpra4LqorCUso3/lUs4RhUvWWnk+yzWJlnIZ8yf7POraIn0AnwSYNnpAEkM4xWfM/5pLY49g1ERpYfHxEOey8W77Jh47H2McC2/xUWuOBOT5xXUSYhm4labveW2TijqOjZK+rIv0q7Nten0rumfSg5rbJuajBFYWXfRvWXURz/TUda7b8DyscPtwuuNdN4wjrgxNQw9snA+nn19PApA1MgN5tAPRTZzml5/i/acrbmD3L25tYfABWUor5ANDddtcJgNkV4gseFZX3YAcEP/yLW89DF9284mtxrXJOsUDXhzWmb9qqkqChrgx2uts3d2zXLbEZSaWeN4Yekld5KOVy3x1Yfwyp0UGS1sQwut/TlMaavsyKGO263Rji339Yfk+x+dSr7cUyr7D6kvMvT9DNg9GmuePT2likmLgH2lT4mh4iy9OXuPR7ty9a44ykthqRq4spqZfnc7+sNRWwWBEOZ+JT+//+iwf+j5f6lW9ITlxtVpndVs/wyPuxfLvGgU9dRyWCUOnpHsYhb7ey6+JknYeFAN7fFRTuwykqcS90wFENPassbdehXY3Iw3zi7e/yHiJBsWmAdsEv9wbmOzaH5q0+RTIeAI5sUxfgt5mFizo9eu5QAA==","RKLB":"data:image/webp;base64,UklGRiQBAABXRUJQVlA4IBgBAACwBwCdASpQAFAAPm00l0ikIqIhI/VZGIANiWcAUwTQDcAf/8YJ2uv+cGS8O3vI+XyFtP9C1NXXfvb+bzYC6bjJHJgQjUAAAP78rRAdBwYNTa5U8wiOhW/Ax635dT8+9NsgZT1PmjuLD0IbdbuxHFaw3S4B2FueABMcNOG7dyEOI0NK9xn/VH+9bx9Wfys/LHBpyhe/hC6fA9y2i5AiegBQX54I/vvN8/+QHYleGk7JhAvn//7VUl6BiWMPUbfNmN6e+8nqw9yO8tL/r2ZOH+wZ+4CFKBt1/PntQLhjAZrm/ZlDq+1+FnrtJQ6riXdj6EK/hX+Kj1h3wVw7/38XtWZavhTzpW3pp6aUWvO3Sn2hx5D9AAAAAAAA","MU":"data:image/webp;base64,UklGRtYCAABXRUJQVlA4IMoCAACwEQCdASpQAFAAPm0skkakIi6hK5Vc+dANiWMBhAINcASpSEETlyAEcBK45mvkumCq9tfDrXrVaasjiR9lhzx/+y0NBjA0b9GrswkH2Yy5rA87XLCPnF36WRlGZrsd7LQssGT3nVBvhO7zcpK9dBEDUShTZAB2LLDokn5yzvZoNOhn7b/WZ54opv4kJOXdU7U+eF4YxQAA/v8bEe3DVhwPX8eixFRJuJVXX0VOdePnKbsp/SaRCcDtu2pksktThIJfcRfKW5HUyWSWpwczulFU/75YfdrT3KOJG9DnVyk/GeqauinMQP0AfKjHFvIpBNlyRYBA29Jis3GuHzrat/nF7t88w5JGtNsWkJ/fRh9ZxSTsrxxBBbIK/GfeI/09vTAEvfrNVhRA4fLP2PfrH/NbEKG1jZSUPlHOHJzyPc0K/n//STPO1uVEplRfkfyp9unUMmo/K7hb8hiD6hHiIwQMD6Mnf49nsWZTukCNIJtYtye50oBjc+SWfIEyUnsu6HTg4wwKFwKZbh4p+mECZ1qpL1c0QU47TWvqrLxm2AO5yToscSAM5mjLQRBYLhl4EDj0ZPqJNXMneey6teHnisN1Tb77L24a+05Qb67DDnRz+lf1nhNojqXm0mFl3kMFeCS9uUYH+oB2qzk7fv/AHpZPQ8Pf8DCXkn1jl2s9P6eD1x0soMEOUV7CR8nNoZ8JC7d4Dx05qXFG5VFtWEuwmhn+7vBpAAyBkE3GLme/xz/am97UvC6a7p4zd9fkHzz0++tPanrpDuimbIoq/8G6mPDF/T8THlI2JfzMwo2rY1+7U6bNsAH7+bzLxbDJozY1lC1DMFusuPFurXvRd/wef2aPfwJrnYVam207XsDwF6cU+wWKFmv9AP+XFgNBjbvg0QFzLZ6OLlMuJ30dqwkkJQ2XZR82gklo1vXlMeI4CDR53PFztWqQpQqAAAA=","LINK":"data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4NCjwhLS0gR2VuZXJhdG9yOiBBZG9iZSBJbGx1c3RyYXRvciAyNi4wLjMsIFNWRyBFeHBvcnQgUGx1Zy1JbiAuIFNWRyBWZXJzaW9uOiA2LjAwIEJ1aWxkIDApICAtLT4NCjxzdmcgdmVyc2lvbj0iMS4wIiBpZD0ia2F0bWFuXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4Ig0KCSB2aWV3Qm94PSIwIDAgODAwIDYwMCIgc3R5bGU9ImVuYWJsZS1iYWNrZ3JvdW5kOm5ldyAwIDAgODAwIDYwMDsiIHhtbDpzcGFjZT0icHJlc2VydmUiPg0KPHN0eWxlIHR5cGU9InRleHQvY3NzIj4NCgkuc3Qwe2ZpbGw6IzMzNUREMjt9DQoJLnN0MXtmaWxsOiNGRkZGRkY7fQ0KPC9zdHlsZT4NCjxjaXJjbGUgY2xhc3M9InN0MCIgY3g9IjM5OS44IiBjeT0iMjk5LjYiIHI9IjIyOS4zIi8+DQo8cGF0aCBjbGFzcz0ic3QxIiBkPSJNMzk5LjEsMTQ2LjdsLTI3LjgsMTZsLTc1LjcsNDMuOGwtMjcuOCwxNnYxNTEuNWwyNy44LDE2bDc2LjQsNDMuOGwyNy44LDE2bDI3LjgtMTZsNzUtNDMuOGwyNy44LTE2VjIyMi41DQoJbC0yNy44LTE2bC03NS43LTQzLjhMMzk5LjEsMTQ2LjdMMzk5LjEsMTQ2Ljd6IE0zMjMuNCwzNDJ2LTg3LjZsNzUuNy00My44bDc1LjcsNDMuOFYzNDJsLTc1LjcsNDMuOEwzMjMuNCwzNDJ6Ii8+DQo8L3N2Zz4NCg==","XAUT":"data:image/webp;base64,UklGRkIEAABXRUJQVlA4IDYEAACwFQCdASpQAFAAPmUokUWkIqGXqq+sQAZEtgBYkvD/buYI0Z4/zga2/iN0eRR6cfAM4fzAP1l6SvmA86r00+cZ1G/oAdLPgJdnXGdW5yyNKU0Ju9lLgDHuxOPNXSWdOmOXF09DDUWBTKZTcVnmVqTaTOG4LTDmKBW72WYW+FGo9FVUG8AjExKU+CsHoOKcRSxCxKKOtn7WsL6LHvmQsTc+5/ahG99oupGg67zCm90tvyNRgEagAAD+/IwtrkSqQ0yNDvIH8M9+bo5rXbkyooEA8Z5Bq0DzuexJ/O/zlCKsQ2zGx/SInZdV0/S+g/f+AUh4Kum/tDtUrO2ZIMqpQTjw7QXehLNBYeZN6cV6HnVUa59/hkt/fI/JjxFgtRx/OnRG+/DEBFVY6VY48lISj40uySsEGoPTpcHDTfhnK2dsVee7Gl+lHZ08S9yAFb5ufm9zC/ur+qpb6GMca/28kVwtBJcd5cJeBP4XV9V8rBFYDd8J7Lz9n1D/ZBYpWdkPfQb4gR+JWGv+9TLNQDPyLM8qjDYIK9k8CCJK3kUzXdiX/NC6q3z8S08uZMDsQMZQ/PTX93kwL3CQUTjG/GGU9Ryas7gLK0U0ivrNU3OwdTtjqXlxKzqnweRmRXAC947aGJHw3h68mmmIdBpyuM/TcQjUDqdjD9ZoUGod3olxml4BDoAkBYjt0WmMgEw/tnN+ycNbd1lQS30tlgFZY6YWdJPrtus/9++zp+khMfBn52aU8ReoyM2M2LYK+ddzDYSVWK2QfSS20cvzNB9FQjOJ+OqBbX9YMcxeaIDgvJiEmlpnZqS5h3HKcJDqCFaRGSXfaTVc4D2Fon/Jzvx9IqIe8Sg9YFhVB+DMDX989swEXrfbQz8LVrlKpMdeBKat5jjDzu6FqxW3Gfpey4UmOcQbWJgCajCnbdMx7FDcTk/YMm/b+gTzs8F7GSQSGCXLKXKVqlgHgj8xO2YMKh643UezaywCmmv8TxbQxQ6mj7Q5tJ/9t+4pmTPRWanzG3fuqjpesRGXurc8zj9QwDEBGGVnzpudsfU1roY3fOHxyhHJOaAwqn61hhVvN5frTBh7cX3ZcS7AKnhnGqZQfa7V+Qj3nyphvCWHhVl9bEFeM9y8yZVMsI+rl+hc4VscueW1H3rqwnhMavrpKufQYr3Vs1I+mp1tRy1s5FS7DB2DnJqolMufEplz7BflzyvF4kIu9UJJX/VD1JgeJH4Qx8vP0bE9XYVN1/vo6/njSSupe+SeN3p7Ss444G9yjpZbS6bmXHLe+ZfbVTBr3xEY8/Bm7mLtRNA1A7atpMWMYkURhRGkqecBPC39N1ixZ50ETl9Ml1PXhnHVmGT/Ywh1z/GZF5xFolNgTvXEgcA+4b2lAwWP3Y1w38futanuoGK+49aWDi1jDKkrXIpKBE+rZ+V5DeRvRdqHNXO6AAAA","SQQQ":"data:image/webp;base64,UklGRmICAABXRUJQVlA4IFYCAAAwDACdASpQAFAAPm00lEckIyIhK5cYgIANiUAalqFciYY/bic8PpiKgBPwdYQZGqnba3y5bLcbjtFcRoGN/pOcDO6hMoTmItkPXhDYROYhfljTsVtOiPT+GN4l+LWzbZO4W5cISugVfX/AAP776Ongv+0GVU9rfks8IwrYU+agj4x5Cu7/jGrDLideKows1S9DRYfI3/KB4w1Vb9fh/1SesTcTTZxJk20TSAeQOCF5jOOA0Bwmq9p9t/1NXY3ErhF3g2JAze3LgcfmnTVQH6c9z4m6t/ApvpDV4NtHyXb6FNbZLOKHeAeusCHiDCM0ZUJnk1PiUNIbIcXQwLD26yN85LPFjrn1nBtHeVuiatX93O4G3i3hfrdFbx0ZPKS+i20DrLjRu/9t02e9z8U3Qi2pd6r28rPEfBEctT2HB/+mMVYyqARBHLyGw67anCiknD7OjwIe/VSUeXjUgt0ahebesRBeVJKu0bKopHBTnyG9Ba9aWgExexfJbk9pI5sz9m0739j+p4/gNI+nAQYWs8+bBEzW6cV5CNHz3TrbSQ7iArZd8biovt9wpLJ6HYNanA4MwHtxjrHu20f0oovGjryVgBWPUMJt/ukGbsKq/fAZSZHmTNs0hjHpivN/qjiokUOOmBdCPcnDNsvtFvGgzBv2GDm/GoahnVldZPhqV7MmHu5azV3xzc0WzdRZp6Ty6R9CzQE0ihU6d4GZd0o0oozhwth3gJIzNSnRxGtUTicZ2gWusHDqXXAqgu85/xTXgV8Qu9Q6nHFAa6IQ8g3PrkX7gAAAAAAA","GOOGLx":"data:image/webp;base64,UklGRqwDAABXRUJQVlA4IKADAABwFwCdASpQAFAAPm0ukUWkIqGWam8wQAbEsgBmooZ67T17jId8jFbrd/d+dX+q+xP8d+hF0gPMP9gHvj+hP/KeoB/VeoQ/Wb2AP1J9Mb9r/gs/bP9h/awzEDrCUQz9E7zVQXghpJppvlnwP0Ozh3rUGf7h83OYlo2DHAYe1cpuTv/BLiESOhZxFDA1hjQjx8m/NBp7ozhGzBbOBZEr6dnndas/Ml5bxEgn4QA0hydwkWMihDsvijo64HncdJyDUKsJsL0AAP78qUAECG/Iq/6DvDh2DMSB6oOMR5ybhGhHa73ju3gWBKmVFwDjHjv8t9w8Kqmh5SU6xc1o2kVgaNIYEJd1PETJQYLd691CwgPYwV9CajVoN4lMKd2R4lCCPG6COBjSAKN886itV2NAozBM8rzzbbzq2fd/hqqQSRF/zjSUmv/L/kzD+xxeIdcn48wu/xE981BD3RVzn3779R54COo7IlgM2oaLBpP6Xq/SxtNwt6EFcAsG+BeumRntN9K+yUpqfC53l65fstlXQaHBttgELRBPiObjU4+IW0I+EzSNjwiADad6gQ8Ifwot36fALP7hJ9/Ygq8hLwdXBh/R8j5mSLRpMKfnzZ5DTDOKqlk8uk6fSHWb+d6VPwbCA5o8CY5BCVv4vLAA3VNuKpj7neNRNpgDsVit/sQ3i9qCJz3dMy81RFjZxxACe/TMX9hj1hqN9GQu7HVl+0I+yMzSK4VyjadcMlvZ/urd6EO+J9dFZGNMQqHGJ/yCPL3FegJdIn/5Zn5q8bQpAYfgBvC8Mai5j4MlpFe4btA/++0Hu/EktKqSBn4rDf4443D4vuQanSe1ecKL8tpDkt1zxfQQJ48AiSTcqc0B7YA0pmh/+YX+/fdSkCSTK7OothhMsm7qllnAYbmfiNKe9vdRtkmLNJ5Uc0xC5Ok+FkvLdyfOTHX7dgNMH7nZBYHEryAa2gA+W1L0kEfAyQlZZkdlAahu3JMDcAqKoxhV4QyhSvOoVEJIJQRiY9zpj055+A9pVK4H1N1v3DKCv/obhMyigIlEABsa9TxxLALAhOl3xi3wsydi2FwwiG+EC8vITExUJhetVGyfoglfckH92LcQ9Ddk9hTheH4DsxTH9onoeRgx9xSvguiLUvNzLaOThzOfZi8s0dSmoDnctoOKjsYEnsCtgbgKoHRr4Ajk3R1oWb2vggmHlfcD8k/mpbry4USzJFkXtoEKzPI/hWvsld6M0AAA","QUBT":"data:image/svg+xml;base64,PCEtLSBieSBUcmFkaW5nVmlldyAtLT48c3ZnIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiB2aWV3Qm94PSIwIDAgMTggMTgiPjxwYXRoIGZpbGw9InVybCgjYWRubmpqb2VlKSIgZD0iTTAgMGgxOHYxOEgweiIvPjxwYXRoIGQ9Ik0zLjkgN0MyLjg1IDcgMiA3LjgzIDIgOC44NHYuMzJDMiAxMC4xNyAyLjg1IDExIDMuOSAxMUg4LjZjLjA5IDAgLjEzLS4xLjA2LS4xNkw2LjkgOS40Nkg1LjE1Yy0uMDYgMC0uMDkuMDctLjA0LjFsLjU2LjQ0SDQuMzRjLS41OSAwLTEuMDctLjQ1LTEuMDctMXMuNDgtMSAxLjA3LTFoMS42OGMuNiAwIDEuMDcuNDUgMS4wNyAxdi4xMmwxLjA3Ljg3Yy4xMy0uMjUuMi0uNTMuMi0uODN2LS4zMkM4LjM2IDcuODMgNy41MSA3IDYuNDYgN0gzLjl6TTE0IDdoLTMuNGMtMS4wNiAwLTEuOTIuODMtMS45MiAxLjg0di4zMmMwIDEuMDEuODYgMS44NCAxLjkyIDEuODRIMTR2LTFoLTIuOThjLS41OSAwLTEuMDctLjQ1LTEuMDctMXMuNDgtMSAxLjA3LTFIMTRWN3ptLjMgMGgxLjN2MWgtMS4zVjd6bTAgMS41aDEuM1YxMWgtMS4zVjguNXoiIGZpbGw9IiNmZmYiLz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImFkbm5qam9lZSIgeDE9IjMuMzUiIHkxPSIzLjEyIiB4Mj0iMjEuOSIgeTI9IjI0LjQzIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzFBMUUyMSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA2MDYwQSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg=="}};
const PD_COLORS = ["#2b4c8c", "#d4a21a", "#6f87b8", "#8a6100", "#bcc8e0", "#e8c766", "#59544b", "#3d5f9f", "#b08a2e", "#9aa9c8"];
const PD_RANGES: { v: string; label: string; days: number }[] = [{ v: "1h", label: "1 hour", days: 0 }, { v: "24h", label: "24 hours", days: 1 }, { v: "7d", label: "7 days", days: 7 }, { v: "30d", label: "30 days", days: 30 }, { v: "all", label: "All", days: 0 }];
const usd = (v: number): string => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const PD_WALLET: Record<string, string> = {"Prorookie": "7bXwNx3YfPhoHEGPVBHgXmrF1K4gmj3G5eT5BFm72eEN", "El Tridente": "BiMJ5Hg9Z2qdRENL5dv1uzd8PpFJs57w1k9bKProrsmP", "Merja": "EEUpufct2NGn1H8ivEYLMwh5mER5uen78vAMVj2e3rX5", "Patrick": "A5i2acWTMKHDai5AuZRF6YG7GCBhpXYZZPYndXZHSnv5", "IAPEIN": "8d5qwgizeEEdW3NTdbqT9Fn6YRkMFbtHL87APjHK99Xt", "Randolph": "8TaATu6VtRek1YAh2r3nXGNg2aQNsXptZwvk7N77fjFV", "Port Olympic DeFi Boy": "9p3NaLhWWTrCk2zs72oRSpzvgjc9xtQUR42Bjq1qu62m", "BerlinTrumpet": "7Vx1tPkZyRu474ufbiYHs9q4pgN8QF8e7NnNyuNQ1Txh", "Jule Jule Official": "9EUmKzQcZJCRv8ig14E9KtNHHbxF4PUqaE6VysQ1Te3o", "Vernon": "8u9SEd77yHqw3EnLpe6DuaSk27n9m6NjnE2RX3Eh8t2e", "BlindSurvivor": "25wd5N98dMaeJF2XLWb1A3Bo1VSYjZ1veiL5dFACvx9W", "Coloseum": "2QHJkK6FKc5KwigEVsWusgTmYv8YBxQVy5aCED8iqV5A", "attila": "24dWUhdhM8hW3qduNma5bJaYquD14RQHX7dqMQT1gxDc", "Captain Ahab": "CBYZgYPQaZULHUSymRVUzEzTg7rRP5B8xiq4vfTK8xXA", "Leo Loewe": "6aMgdiANQT4BKHSp1yLt8qd5RuaqiC6epWMwq1xPonoZ", "The Nest": "HbmHhM95MN9MREEZkdKEYkQM26KrYXweGby2Rhjr9nSS", "André Kostolany": "HxS9AN4KQSfBr157MLq23g1n1aeg7MYiiRnahktcz23t", "Dies das": "JD4Z6Z9BVgU3KbkVMpGTkGYHAyBQo7fRJMJgLM6FHW7T", "HuUy...U37N": "HuUy1Z1wHgqE4LF8FYr1wnxg1oYJpLscP2mA8CptU37N", "EHudson": "9mv1cJE7UuWd8UE9b63n7wbCv96DMcEyqa627oufXRwt"};
function pdCopyText(t: string): Promise<boolean> {
  const fb = () => { try { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); document.body.removeChild(ta); return ok; } catch { return false; } };
  try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => fb()); } catch { /* fall through */ }
  return Promise.resolve(fb());
}
function PortfolioDetail({ r, onBack, upC, downC, onCopy, onAsset, restore, onToast }: { r: Row; onBack: () => void; upC: string; downC: string; onCopy: () => void; onAsset: (t: string) => void; restore: string | null; onToast: (m: string) => void }) {
  const pf = PFDATA.P[r.name];
  const [rg, setRg] = useState<string>("all");
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    const el = restore ? (document.querySelector('[data-alloc="' + restore.replace(/"/g, "") + '"]') as HTMLElement | null) : null;
    if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); return; }
    window.scrollTo(0, 0); h1Ref.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const k = (ev: globalThis.KeyboardEvent) => { if (ev.key === "Escape" && !ev.defaultPrevented) onBack(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onBack]);
  const tvl = num(r.tvl);
  const [mode, setMode] = useState<string>("performance");
  const [aHover, setAHover] = useState<string | null>(null);
  const [efTip, setEfTip] = useState<boolean>(false);
  const [sel, setSel] = useState<string[]>([]);
  const [amOpen, setAmOpen] = useState<boolean>(false);
  const amRef = useRef<HTMLDivElement | null>(null);
  const amBtn = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!amOpen) return;
    const d = (ev: globalThis.PointerEvent) => { if (amRef.current && !amRef.current.contains(ev.target as Node)) setAmOpen(false); };
    document.addEventListener("pointerdown", d);
    requestAnimationFrame(() => (amRef.current?.querySelector(".lb-pd-amenu button") as HTMLButtonElement | null)?.focus());
    return () => document.removeEventListener("pointerdown", d);
  }, [amOpen]);
  const selToggle = (t: string) => setSel((x) => (x.indexOf(t) >= 0 ? x.filter((y) => y !== t) : x.concat(t)));
  const [aPin, setAPin] = useState<string | null>(null);
  const [hi, setHi] = useState<number | null>(null);
  const seed = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  const exSeries = (key: string, base: number, vol: number, n: number, t1x: number, step: number): [number, number][] => { const rnd = seed(r.name + key); let v = base; const out: [number, number][] = []; for (let i = 0; i < n; i++) { v += (rnd() - 0.5) * vol; out.push([t1x - (n - 1 - i) * step, v]); } return out; };
  const range = PD_RANGES.find((x) => x.v === rg) || PD_RANGES[4];
  const hist = pf ? pf.h : [];
  const lastT = hist.length ? hist[hist.length - 1][0] : 0;
  const is1h = rg === "1h";
  const realPts = is1h ? [] : range.days ? hist.filter((p) => p[0] >= lastT - range.days * 86400) : hist;
  const exN = is1h ? 24 : Math.max(realPts.length, 24);
  const exStep = is1h ? 3600 / 23 : realPts.length > 1 ? (realPts[realPts.length - 1][0] - realPts[0][0]) / (exN - 1) : 3600;
  const lastV = hist.length ? hist[hist.length - 1][1] : 0;
  const isEx = mode !== "value" || is1h;
  const pts: [number, number][] = mode === "performance" ? exSeries("perf" + rg, 0, 1.2, exN, lastT, exStep) : mode === "risk" ? exSeries("risk" + rg, 18, 1.5, exN, lastT, exStep) : is1h ? exSeries("1h", lastV, lastV * 0.002, 24, lastT, exStep) : realPts;
  const chg = isEx ? null : rg === "24h" ? r.d1 : rg === "7d" ? r.d7 : rg === "30d" ? r.d30 : null;
  const delta = pts.length > 1 ? pts[pts.length - 1][1] - pts[0][1] : 0;
  const col = rg === "all" || isEx ? (isZero(delta) ? "var(--lb-grey)" : delta > 0 ? upC : downC) : chg === null || isZero(chg) ? "var(--lb-grey)" : chg > 0 ? upC : downC;
  const al = pf ? pf.al : [];
  const assetLines = al.map(([t, w], k) => { const rnd = seed(r.name + t + mode + rg); let m = 1; return pts.map((p) => { m *= 1 + (rnd() - 0.5) * 0.04; return [p[0], mode === "value" ? p[1] * (w / 100) * m : p[1] + (k - al.length / 2) * 0.6 + (m - 1) * 10] as [number, number]; }); });
  const W = 600, H = 180;
  const vals = pts.map((p) => p[1]).concat(...assetLines.filter((_, i) => sel.indexOf(al[i][0]) >= 0).map((l) => l.map((p) => p[1])));
  const mn = Math.min(...vals), mx = Math.max(...vals), sp = mx - mn || 1;
  const t0 = pts.length ? pts[0][0] : 0, t1 = pts.length ? pts[pts.length - 1][0] : 1;
  const xy = (p: [number, number]) => [((p[0] - t0) / (t1 - t0 || 1)) * (W - 4) + 2, 10 + (H - 20) * (1 - (p[1] - mn) / sp)];
  const path = (l: [number, number][]) => l.map((p, i) => { const [x, y] = xy(p); return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }).join(" ");
  const d = path(pts);
  const MO = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const hm = (dt: Date) => String(dt.getHours()).padStart(2, "0") + ":" + String(dt.getMinutes()).padStart(2, "0");
  const fmtD = (t: number) => { const dt = new Date(t * 1000); if (is1h) return hm(dt); return MO[dt.getMonth()] + " " + dt.getDate(); };
  const fmtTip = (t: number) => { const dt = new Date(t * 1000); return is1h ? hm(dt) : MO[dt.getMonth()] + " " + dt.getDate() + (rg === "24h" || rg === "7d" ? ", " + hm(dt) : ""); };
  const fmtV = (v: number) => mode === "value" ? usd(v) : mode === "performance" ? (v > 0 ? "+" : "") + v.toFixed(2) + "%" : v.toFixed(1) + "%";
  const tipAt = (i: number) => fmtTip(pts[i][0]) + " · " + fmtV(pts[i][1]);
  const nPts = pts.length - 1;
  const move = (e: PointerEvent<HTMLDivElement>) => { const b = e.currentTarget.getBoundingClientRect(); const f = Math.max(0, Math.min(1, (e.clientX - b.left) / (b.width || 1))); setHi(Math.round(f * nPts)); };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setHi((h) => Math.max(0, Math.min(nPts, (h ?? nPts) + (e.key === "ArrowLeft" ? -1 : 1)))); }
    else if (e.key === "Home") { e.preventDefault(); setHi(0); } else if (e.key === "End") { e.preventDefault(); setHi(nPts); }
  };
  const hiOk = hi !== null && hi <= nPts ? hi : null;
  const valPts: [number, number][] = is1h ? exSeries("1h", lastV, lastV * 0.002, 24, lastT, exStep) : realPts;
  const bi = !valPts.length ? -1 : hiOk === null ? valPts.length - 1 : valPts.reduce((bj, p, j) => (Math.abs(p[0] - pts[hiOk][0]) < Math.abs(valPts[bj][0] - pts[hiOk][0]) ? j : bj), 0);
  const balV = bi >= 0 ? valPts[bi][1] : null;
  const bal0 = valPts.length ? valPts[0][1] : null;
  const balDiff = balV !== null && bal0 !== null ? balV - bal0 : 0;
  const balPct = bal0 ? (balDiff / bal0) * 100 : 0;
  const balFlat = isZero(balPct);
  const balColor = balFlat ? "var(--lb-grey)" : balPct > 0 ? upC : downC;
  const balChg = balFlat ? "0% $0.00" : (rg === "all" ? (balPct > 0 ? "↗ +" : "↘ -") : (balPct > 0 ? "↗ +" : "↘ ") + balPct.toFixed(2) + "% " + (balDiff >= 0 ? "+" : "-")) + usd(Math.abs(balDiff));
  const balDate = hiOk !== null && bi >= 0 ? fmtTip(valPts[bi][0]) : "";
  const R = 54, CIRC = 2 * Math.PI * R;
  let acc = 0;
  const aHot = aHover;
  void aPin; void setAPin;
  const aHotRow = aHot !== null ? al.find((x) => x[0] === aHot) : undefined;
  const EF_RISKY = ["BTC", "ZEC", "wETH", "SOL", "mSol", "Hype", "AAVE", "LINK", "UNI", "JUP", "xORCA", "STONK", "RKLB", "QUBT", "SQQQ", "SPCX", "MU", "NVDAx", "GOOGLx"];
  const efRisk = al.reduce((acc, [tk, w]) => acc + (EF_RISKY.indexOf(tk) >= 0 ? w : tk === "US Dollar" ? 0 : w * 0.35), 0) / 100;
  const efT = Math.max(0.08, Math.min(0.95, 0.08 + 0.87 * efRisk));
  const efBz = (a: number, b: number, c: number, d: number) => (1 - efT) ** 3 * a + 3 * (1 - efT) ** 2 * efT * b + 3 * (1 - efT) * efT ** 2 * c + efT ** 3 * d;
  const efX = efBz(40, 120, 220, 580), efY = efBz(190, 120, 70, 30);
  const efVol = 12 + (efX / 600) * 24, efRet = 4 + (1 - efY / 220) * 1.3;
  const efDesc = r.name + "'s portfolio: " + Math.round(efVol) + "% volatility, " + efRet.toFixed(1) + "% expected return";
  void efTip;
  return (
    <div className="lb-pd">
      <button type="button" className="lb-pd-back" onClick={onBack} aria-label="Back to Leaderboard">
        <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3.5L5.5 9l5.5 5.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>Leaderboard</span>
      </button>
      <header className="lb-pd-head">
        <Avatar src={r.img} bg={r.bg} size={56} name={r.name} />
        <div style={{ minWidth: 0 }}>
          <h1 ref={h1Ref} tabIndex={-1} className="lb-pd-name">{r.name}</h1>
          {pf && <div className="lb-mono lb-pd-wallet">{pf.w}{PD_WALLET[r.name] && <button type="button" className="lb-pd-wcopy" aria-label="Copy wallet address" onClick={() => pdCopyText(PD_WALLET[r.name]).then((ok) => { if (ok) onToast("Address copied"); })}><svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg></button>}</div>}
        </div>
        <div className="lb-pd-acts">
          <button type="button" className="lb-pd-copy lb-pd-sm" onClick={onCopy}>Copy portfolio</button>
          <button type="button" className="lb-pd-copy lb-pd-sm" onClick={() => pdCopyText("https://markowitz.finance/user/" + (PD_WALLET[r.name] || "")).then((ok) => { if (ok) onToast("Link copied"); })}>Share portfolio</button>
        </div>
      </header>

      <section className="lb-pd-sec" aria-label="Portfolio performance">
        {balV !== null && (
          <div className="lb-pd-bal">
            <div className="lb-mono lb-pd-balv">{usd(balV)}</div>
            <div className="lb-pd-balc"><span className="lb-mono" style={{ color: balColor, fontWeight: 600 }}>{balChg}</span>{balDate && <span className="lb-mono lb-pd-bald">{balDate}</span>}</div>
          </div>
        )}
        <div className="lb-pd-ranges lb-pd-modes" role="group" aria-label="Chart">
          {[["performance", "Performance"], ["value", "Value"], ["risk", "Risk"]].map(([v, l]) => <button key={v} type="button" aria-pressed={mode === v} className={mode === v ? "on" : ""} onClick={() => { setMode(v); setHi(null); }}>{l}</button>)}
        </div>
        <div className="lb-pd-ranges" role="group" aria-label="Period">
          {PD_RANGES.map((x) => <button key={x.v} type="button" aria-pressed={rg === x.v} className={rg === x.v ? "on" : ""} onClick={() => { setRg(x.v); setHi(null); }}>{x.label}</button>)}
        </div>
        {rg !== "all" && !isEx && <div className="lb-pd-chg"><Pct v={chg} /></div>}
        {pts.length > 1 && (
          <div className="lb-pd-chart">
            <div className="lb-pd-scrub" tabIndex={0} role="group" aria-label="Portfolio performance" onKeyDown={key} onBlur={() => setHi(null)} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHi(null)} onPointerUp={(e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse") setHi(null); }}>
              <svg viewBox={"0 0 " + W + " " + H} width="100%" height={H} preserveAspectRatio="none" aria-hidden="true" style={{ display: "block" }}>
                {assetLines.map((l, i) => sel.indexOf(al[i][0]) < 0 ? null : <path key={i} d={path(l)} fill="none" stroke={PD_COLORS[i % PD_COLORS.length]} strokeWidth={1.25} strokeDasharray="4 3" opacity={0.85} vectorEffect="non-scaling-stroke" />)}
                <path d={d + " L " + (W - 2) + " " + H + " L 2 " + H + " Z"} fill={col} opacity={0.08} />
                <path d={d} fill="none" stroke={col} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                {hiOk !== null && <line x1={xy(pts[hiOk])[0]} x2={xy(pts[hiOk])[0]} y1={0} y2={H} stroke="var(--lb-ink)" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
              </svg>
              {hiOk !== null && <span className="lb-pd-dot" style={{ left: (xy(pts[hiOk])[0] / W) * 100 + "%", top: xy(pts[hiOk])[1] + "px", background: col }} />}
              {hiOk !== null && <span className="lb-mono lb-pd-tip" style={{ left: Math.min(84, Math.max(16, (hiOk / (nPts || 1)) * 100)) + "%" }}>{tipAt(hiOk)}</span>}
              <span className="lb-sr" aria-live="polite">{hiOk !== null ? tipAt(hiOk) + (balV !== null && mode !== "value" ? ", " + usd(balV) : "") + ", " + balChg : ""}</span>
            </div>
            <div className="lb-pd-axis lb-mono"><span>{fmtD(t0)}</span><span>{fmtD(t1)}</span></div>
          </div>
        )}
        {al.length > 0 && (
          <div className="lb-pd-legend">
            <span><i className="lb-pd-solid" style={{ color: col }} />Total</span>
            <div className="lb-pd-am" ref={amRef} onKeyDown={(e) => { if (e.key === "Escape" && amOpen) { e.preventDefault(); setAmOpen(false); amBtn.current?.focus(); } }}>
              <button ref={amBtn} type="button" className="lb-pd-ambtn" aria-haspopup="true" aria-expanded={amOpen} onClick={() => setAmOpen((o) => !o)}>Assets<svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true" style={{ transform: amOpen ? "rotate(180deg)" : "none" }}><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg></button>
              {amOpen && (
                <div className="lb-pd-amenu" role="group" aria-label="Assets">
                  {al.map(([t], i) => (
                    <button key={t} type="button" role="checkbox" aria-checked={sel.indexOf(t) >= 0} onClick={() => selToggle(t)}>
                      {PFDATA.LOGO[t] ? <img src={PFDATA.LOGO[t] as string} alt="" width={20} height={20} /> : <span className="lb-pd-ph">{t.slice(0, 2)}</span>}
                      <span className="lb-pd-amt">{t}</span>
                      <i className="lb-pd-dash" style={{ color: PD_COLORS[i % PD_COLORS.length] }} />
                      <span className="lb-pd-chk" aria-hidden="true">{sel.indexOf(t) >= 0 ? "✓" : ""}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {al.map(([t], i) => sel.indexOf(t) < 0 ? null : <button key={t} type="button" className="lb-pd-chip" aria-pressed={true} onClick={() => selToggle(t)}><i className="lb-pd-dash" style={{ color: PD_COLORS[i % PD_COLORS.length] }} />{t} <span aria-hidden="true">×</span></button>)}
          </div>
        )}
      </section>

      {al.length > 0 && (
        <section className="lb-pd-sec" aria-label="Allocation">
          <div className="lb-pd-sechead">
            <h2 className="lb-pd-h2">Allocation</h2>
            <button type="button" className="lb-pd-copy" aria-disabled="true" onClick={onCopy}>Copy allocation</button>
          </div>
          <div className="lb-pd-alloc">
            <div className="lb-pd-donut">
              <svg width={140} height={140} viewBox="0 0 140 140" role="group" aria-label="Allocation">
                <g transform="rotate(-90 70 70)">
                  <circle cx={70} cy={70} r={R} fill="none" stroke="var(--lb-head)" strokeWidth={16} />
                  {al.map(([t, p], i) => { const len = (p / 100) * CIRC; const isH = aHot === t; const el = <circle key={t} cx={70} cy={70} r={R} fill="none" stroke={PD_COLORS[i % PD_COLORS.length]} strokeWidth={isH ? 20 : 16} strokeOpacity={aHot !== null && !isH ? 0.35 : 1} strokeDasharray={Math.max(0, len - 1.5) + " " + CIRC} strokeDashoffset={-acc} className={"lb-pd-slice" + (AssetsView.has(t) ? "" : " na")} {...(AssetsView.has(t) ? { role: "link", tabIndex: 0, "aria-label": "Open " + t + " details", onKeyDown: (e: KeyboardEvent<SVGCircleElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onAsset(t); } }, onClick: () => onAsset(t) } : { role: "img", "aria-label": t + ", " + Math.round(p) + "%" })} onPointerEnter={() => setAHover(t)} onPointerLeave={() => setAHover(null)} onFocus={() => setAHover(t)} onBlur={() => setAHover(null)} />; acc += len; return el; })}
                </g>
              </svg>
              <div className="lb-pd-donut-c">{aHotRow ? <><b className="lb-mono">{Math.round(aHotRow[1])}%</b><span>{aHotRow[0]}</span></> : <><b className="lb-mono">{pf && pf.apy !== null ? pf.apy.toFixed(2) + "%" : "–"}</b><span>APY</span></>}</div>
            </div>
            <ul className="lb-pd-list">
              {al.map(([t, p]) => (
                <li key={t} className={(aHot === t ? "hot" : aHot !== null ? "dim" : "") + (AssetsView.has(t) ? "" : " na")} onPointerEnter={() => setAHover(t)} onPointerLeave={() => setAHover(null)} {...(AssetsView.has(t) ? { role: "link", tabIndex: 0, "data-alloc": t, "aria-label": "Open " + t + " details", onClick: () => onAsset(t), onFocus: () => setAHover(t), onBlur: () => setAHover(null), onKeyDown: (e: KeyboardEvent<HTMLLIElement>) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onAsset(t); } } } : {})}>
                  {PFDATA.LOGO[t] ? <img src={PFDATA.LOGO[t] as string} alt="" width={24} height={24} /> : <span className="lb-pd-ph">{t.slice(0, 2)}</span>}
                  <span className="lb-pd-t">{t}</span>
                  <span className="lb-mono lb-pd-w">{Math.round(p)}%</span>
                  <span className="lb-mono lb-pd-v">{usd((p / 100) * tvl)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="lb-pd-sec" aria-label="Efficient frontier">
        <div className="lb-pd-sechead"><h2 className="lb-pd-h2">Efficient frontier</h2></div>
        <div className="lb-pd-efwrap">
          <div className="lb-pd-ylab lb-mono">Expected return</div>
          <div className="lb-pd-yt lb-mono" aria-hidden="true">{[4.2, 4.4, 4.6, 4.7, 4.8, 5, 5.2].map((v) => <span key={v} className={v === 4.7 ? "efm" : v === 4.2 || v === 5.2 ? "" : "efd"} style={{ top: (1 - (v - 4) / 1.3) * 100 + "%" }}>{v}%</span>)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="lb-pd-ef">
              <svg className="lb-pd-efsvg" viewBox="0 0 600 220" width="100%" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block" }}>
                <defs><linearGradient id="lbpdef" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={downC} /><stop offset="1" stopColor={upC} /></linearGradient></defs>
                <line x1={1} x2={1} y1={0} y2={220} stroke="var(--lb-stone)" vectorEffect="non-scaling-stroke" />
                <line x1={0} x2={600} y1={219} y2={219} stroke="var(--lb-stone)" vectorEffect="non-scaling-stroke" />
                <path d="M40 190 C 120 120, 220 70, 580 30" fill="none" stroke="url(#lbpdef)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className={"lb-pd-efpt" + (efX > 330 ? " lb-pd-efr" : "")} style={{ left: (efX / 600) * 100 + "%", top: (efY / 220) * 100 + "%" }} tabIndex={0} role="img" aria-label={efDesc} onPointerEnter={() => setEfTip(true)} onPointerLeave={() => setEfTip(false)} onFocus={() => setEfTip(true)} onBlur={() => setEfTip(false)}><i style={{ background: "var(--lb-focus)" }} /><span aria-hidden="true">{r.name}</span></span>
              {efTip && <span className={"lb-mono lb-pd-tip lb-pd-eftip" + (efX > 330 ? " r" : " l")} style={{ top: (efY / 220) * 100 + "%" }}>{Math.round(efVol) + "% volatility · " + efRet.toFixed(1) + "% expected return"}</span>}
            </div>
            <div className="lb-pd-xt lb-mono" aria-hidden="true">{[15, 20, 25, 30, 35].map((v) => <span key={v} className={v === 20 || v === 30 ? "efd" : ""} style={{ left: ((v - 12) / 24) * 100 + "%" }}>{v}%</span>)}</div>
            <div className="lb-pd-xlab lb-mono">Volatility</div>
          </div>
        </div>
      </section>

    </div>
  );
}

function App() {
  const theme = useGrokTheme();
  const dark = theme.kind === "dark";
  const [period, setPeriod] = useState<Period>("24h");
  const [demo, setDemo] = useState<Demo>("data");
  const [toast, setToast] = useState<string>("");
  const [q, setQ] = useState<string>("");
  const [openPf, setOpenPf] = useState<string | null>(null);
  const [openAsset, setOpenAsset] = useState<string | null>(null);
  const [restoreAsset, setRestoreAsset] = useState<string | null>(null);
  const pfOrigin = useRef<number>(0);
  const openPortfolio = (n: string) => { pfOrigin.current = window.scrollY; setRestoreAsset(null); setOpenAsset(null); setOpenPf(n); };
  const closePortfolio = () => {
    const n = openPf; setOpenPf(null);
    requestAnimationFrame(() => { window.scrollTo(0, pfOrigin.current); (document.querySelector('[data-pf="' + (n || "").replace(/"/g, "") + '"]') as HTMLElement | null)?.focus({ preventScroll: true }); });
  };
  const pfKey = (n: string) => (ev: KeyboardEvent<HTMLDivElement>) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openPortfolio(n); } };
  const searchRef = useRef<HTMLInputElement | null>(null);
  const clearSearch = () => { setQ(""); searchRef.current?.focus(); };
  const label = PERIODS.find((x) => x.v === period)?.label ?? "24h";
  // Rank = descending % change for the selected period
  const ranked = useMemo(() => {
    const withChg = ROWS.map((r) => ({ ...r, chg: changeFor(r, period) }));
    withChg.sort((a, b) => (b.chg === null ? -Infinity : b.chg) - (a.chg === null ? -Infinity : a.chg));
    return withChg.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [period]);
  const top3 = ranked.slice(0, 3);
  const podium = [top3[1], top3[0], top3[2]];

  // FLIP: snapshot positions before a reorder, play the inversion when elements re-attach
  const snap = useRef<Map<string, DOMRect>>(new Map());
  const els = useRef<Map<string, HTMLElement>>(new Map());
  const pend = useRef<Map<string, { raf: number; t: number }>>(new Map());
  const cancelEl = (k: string, el: HTMLElement) => {
    const p = pend.current.get(k);
    if (p) { cancelAnimationFrame(p.raf); clearTimeout(p.t); pend.current.delete(k); }
    el.style.transition = "none"; el.style.transform = ""; el.style.zIndex = ""; el.style.opacity = "";
  };
  const snapshot = () => {
    const m = new Map<string, DOMRect>();
    els.current.forEach((el, k) => { cancelEl(k, el); if (el.isConnected) m.set(k, el.getBoundingClientRect()); else els.current.delete(k); });
    snap.current = m;
  };
  const flip = (key: string) => (el: HTMLElement | null) => {
    if (!el) return;
    els.current.set(key, el);
    const first = snap.current.get(key);
    if (!first) return;
    snap.current.delete(key);
    if (reduceMotion()) return;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left, dy = first.top - last.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    cancelEl(key, el);
    if (Math.hypot(dx, dy) > 240) {
      // Far travel: cross-fade in place instead of sliding across the list
      el.style.opacity = "0";
      const rafF = requestAnimationFrame(() => {
        el.style.transition = "opacity " + Math.round(DUR * 0.7) + "ms " + EASE;
        el.style.opacity = "";
        const t = window.setTimeout(() => { el.style.transition = ""; pend.current.delete(key); }, DUR);
        pend.current.set(key, { raf: 0, t });
      });
      pend.current.set(key, { raf: rafF, t: 0 });
      return;
    }
    el.style.transform = "translate(" + dx + "px," + dy + "px)";
    el.style.position = "relative";
    el.style.zIndex = "2";
    const raf = requestAnimationFrame(() => {
      el.style.transition = "transform " + DUR + "ms " + EASE;
      el.style.transform = "";
      const t = window.setTimeout(() => { el.style.zIndex = ""; el.style.transition = ""; pend.current.delete(key); }, DUR + 40);
      pend.current.set(key, { raf: 0, t });
    });
    pend.current.set(key, { raf, t: 0 });
  };
  const changePeriod = (p: Period) => { snapshot(); setPeriod(p); };

  const upC = dark ? "#8fb0f0" : "#2b4c8c";
  const downC = dark ? "#d4a21a" : "#8a6100";

  const rows = useMemo(() => ranked.slice(3), [ranked]);
  const avgChg = changeFor(AVG, period);


  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);


  const retry = () => { setDemo("loading"); setTimeout(() => setDemo("data"), 900); };

  const lbApy = (n: string, avg: boolean): number | null => avg ? AVG_APY : PFDATA.P[n] && PFDATA.P[n].apy !== null ? (PFDATA.P[n].apy as number) : null;
  const row = (r: { rank: number | string; name: string; tvl: string; chg: number | null; bg?: string; img?: string }, avg: boolean) => {
    return (
      <div
        key={avg ? "avg" : r.name}
        ref={avg ? undefined : flip("n:" + r.name)}
        className={"lb-row" + (avg ? " lb-avg" : " lb-open")}
        role="row"
        {...(avg ? {} : { onClick: () => openPortfolio(r.name) })}
      >
        <div className="lb-rank lb-mono" role="cell">{avg ? "Ø" : r.rank}</div>
        <div className="lb-who" role="cell">
          {r.img ? <Avatar src={r.img} bg={r.bg ?? "#141414"} size={38} name={r.name} /> : <span className="lb-avph lb-mono" aria-hidden="true">Ø</span>}
          <div style={{ minWidth: 0 }}>
            {avg ? <div className="lb-name lb-name-wrap">{r.name}</div> : <button type="button" className="lb-name lb-namebtn" data-pf={r.name} aria-label={r.name + ", Portfolio Value " + r.tvl + ", " + (r.chg === null ? "no change data" : (r.chg > 0 ? "+" : "") + r.chg.toFixed(2) + "%")} onClick={(e) => { e.stopPropagation(); openPortfolio(r.name); }}>{r.name}</button>}
            {avg && <div className="lb-cap">Average of all live portfolios</div>}
            <div className="lb-sub lb-mono">{r.tvl}{lbApy(r.name, avg) !== null && <span className="lb-apym"> · APY {(lbApy(r.name, avg) as number).toFixed(2)}%</span>}</div>

          </div>
        </div>
        <div className="lb-c lb-tvl lb-mono" role="cell">{r.tvl}</div>
        <div className="lb-c lb-apy lb-mono" role="cell">{lbApy(r.name, avg) !== null ? (lbApy(r.name, avg) as number).toFixed(2) + "%" : "–"}</div>
        <div className="lb-chgwrap" role="cell">
          <div className="lb-chg">
            {r.chg !== null && !isZero(r.chg) && <Spark cls="lb-sp-l" name={r.name} p={period} pct={r.chg} color={r.chg >= 0 ? upC : downC} />}
            {r.chg !== null && !isZero(r.chg) && <Spark cls="lb-sp-s" w={40} h={24} n={9} sw={2} name={r.name} p={period} pct={r.chg} color={r.chg >= 0 ? upC : downC} />}
            <Pct v={r.chg} />
          </div>
        </div>
        {avg ? <div role="cell" /> : <div role="cell" className="lb-cpyc"><button type="button" className="lb-cpy" aria-label={"Copy " + r.name + "'s portfolio into a new test portfolio"} title={"Copy " + r.name + "'s portfolio into a new test portfolio"} onClick={(e) => { e.stopPropagation(); setToast("Prototype – not functional"); }} onKeyDown={(e) => e.stopPropagation()}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
        </button></div>}
      </div>
    );
  };



  return (
    <div className={"lb" + (dark ? " lb-dark" : "")} style={{ ["--lb-up" as string]: upC, ["--lb-down" as string]: dark ? "#e8c766" : "#8a6100" } as Record<string, string>}>
      <style>{
        "@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');" +
        ".lb{--lb-paper:#f3f0e9;--lb-card:#ffffff;--lb-stone:#d5cfc3;--lb-ink:#141414;--lb-grey:#59544b;--lb-tile:#f7f5ef;--lb-head:#e8e3d8;--lb-blueval:#2b4c8c;--lb-focus:#2b4c8c;--lb-step:#e8e3d8;" +
        "background:var(--lb-paper);color:var(--lb-ink);font-family:'Schibsted Grotesk',system-ui,sans-serif;padding:12px 12px 40px;min-height:100%;box-sizing:border-box;overflow-x:clip}" +
        ".lb.lb-dark{--lb-paper:#141414;--lb-card:#1b1b1b;--lb-stone:#383838;--lb-ink:#f4f1ea;--lb-grey:#aca69b;--lb-tile:#242424;--lb-head:#222222;--lb-blueval:#8fb0f0;--lb-focus:#7fa3e8;--lb-step:#262626}" +
        ".lb *{box-sizing:border-box}" +
        ".lb-wrap{max-width:1040px;margin:0 auto}" +
        ".lb-mono{font-family:'JetBrains Mono',ui-monospace,monospace}" +
        ".lb-h1{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-weight:500;font-size:34px;margin:6px 0 4px;line-height:1.1}" +
        "@media(min-width:640px){.lb-h1{font-size:44px}}" +
        ".lb-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:6px;border:none;background:#2b4c8c;color:#ffffff;font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:14px;font-weight:600;cursor:pointer}" +
        ".lb-nav{display:flex;gap:18px;overflow-x:auto;font-size:11.5px;letter-spacing:.1em;font-weight:500;padding:10px 0 12px;border-bottom:1px solid var(--lb-stone);margin-bottom:10px;scrollbar-width:none}" +
        ".lb-nav span{white-space:nowrap;padding-bottom:4px}" +
        ".lb-card{background:transparent;border:none;border-radius:0}" +
        ".lb-podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:end;padding:20px 10px 0;margin-bottom:18px;overflow:hidden}" +
        "@media(min-width:640px){.lb-podium{gap:16px;padding:28px 28px 0}}" +
        ".lb-pod{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}" +
        ".lb-podp{display:flex;flex-direction:column;align-items:center;min-width:0;max-width:100%}" +
        ".lb-podav{display:inline-flex}" +
        ".lb-podp{animation:lbPodIn 520ms cubic-bezier(0.22,1,0.36,1) both}" +
        ".lb-list{position:relative;overflow:hidden}" +
".lb-search{flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:36px;padding:0 0 0 12px;border:1px solid var(--lb-fieldb);background:var(--lb-head);border-radius:2px;color:var(--lb-ink)}" +
        ".lb-onb,.lb{--lb-fieldb:#857f73}.lb.lb-dark{--lb-fieldb:#8a857b}" +
        ".lb-search:focus-within{outline:2px solid var(--lb-focus);outline-offset:1px}" +
        ".lb-search input{flex:1;min-width:0;height:34px;border:none;background:transparent;color:var(--lb-ink);font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:13px;outline:none;-webkit-appearance:none}" +
        ".lb-search input::placeholder{color:var(--lb-grey);opacity:1}" +
        ".lb-search input::-webkit-search-cancel-button{display:none}" +
        ".lb-search button{width:44px;height:44px;margin:-4px 0;flex-shrink:0;border:none;border-radius:999px;background:transparent;color:var(--lb-ink);font-size:18px;line-height:1;cursor:pointer}" +
        ".lb-search button:focus-visible{outline:2px solid var(--lb-focus);outline-offset:-6px}" +
        "@keyframes lbPodIn{from{opacity:0;transform:translateY(12px) scale(.9)}to{opacity:1;transform:none}}" +
        "@media (prefers-reduced-motion: reduce){.lb-podp{animation:none}.lb-skel{animation:none}}" +
        ".lb-pod-name{font-weight:600;font-size:14px;margin-top:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
        "@media(min-width:640px){.lb-pod-name{font-size:16px}}" +
        ".lb-step{width:100%;margin-top:10px;border-radius:12px 12px 0 0;background:var(--lb-step);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:10px;border:1px solid var(--lb-stone);border-bottom:none}" +
        ".lb-step-n{font-family:'JetBrains Mono',ui-monospace,monospace;font-size:28px;font-weight:600;line-height:1}" +
        ".lb-pod{--ps:var(--pc)}.lb-p1{--pc:#d4a21a;--pn:#8a6100;--ps:#a67700}.lb-p2{--pc:#2b4c8c;--pn:#2b4c8c}.lb-p3{--pc:#6f87b8;--pn:#4f6697}.lb-dark .lb-p1{--ps:#d4a21a}" +
        ".lb-dark .lb-p1{--pn:#e8c766}.lb-dark .lb-p2{--pc:#6f87b8;--pn:#8fb0f0}.lb-dark .lb-p3{--pc:#bcc8e0;--pn:#bcc8e0}" +
        ".lb-pod .lb-step{background:color-mix(in srgb, var(--pc) 12%, var(--lb-card));border-color:color-mix(in srgb, var(--pc) 35%, var(--lb-stone));border-top:2px solid var(--ps)}" +
        ".lb-dark .lb-pod .lb-step{background:color-mix(in srgb, var(--pc) 16%, var(--lb-card))}" +
        ".lb-pod .lb-step-n{color:var(--pn)}" +
        ".lb-pod .lb-podav{border-radius:999px;padding:2px;box-shadow:0 0 0 2px var(--ps)}" +
        ".lb-crown{display:inline-flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:10.5px;font-weight:600;letter-spacing:.06em;padding:3px 8px;border-radius:999px;background:#d4a21a;color:#141414;margin-bottom:8px}" +
        ".lb-bar{display:flex;align-items:center;gap:6px;padding:8px 0;flex-wrap:nowrap}" +
        ".lb-sel{position:relative;display:inline-flex;align-items:center}" +
        ".lb-sel select{appearance:none;-webkit-appearance:none;background:transparent;border:1px solid var(--lb-fieldb);border-radius:2px;min-height:36px;padding:0 26px 0 12px;color:var(--lb-ink);font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:13px;font-weight:600;cursor:pointer}" +
        ".lb-sel svg{right:10px !important}" +
        ".lb-sel select option{color:#141414;background:#ffffff}" +
        ".lb-sel svg{position:absolute;right:14px;pointer-events:none}" +
        ".lb-sel select:focus-visible,.lb-cta:focus-visible,.lb-demo button:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-avph{width:44px !important;height:44px !important;font-size:16px !important}" +
        ".lb-row{display:grid;grid-template-columns:28px minmax(0,1fr) auto 44px;align-items:center;gap:4px 10px;padding:10px 4px;min-height:60px;border-bottom:1px solid var(--lb-stone);background:var(--lb-paper)}" +
        ".lb-subrow{grid-column:2 / -1;white-space:normal;overflow:visible;margin-top:-18px;padding-left:62px}" +
                        ".lb-row:last-child{border-bottom:none;border-radius:0 0 12px 12px}" +
        ".lb-avg{background:var(--lb-paper)}" +
        ".lb-rank{font-size:11.5px;font-weight:500;text-align:center;color:var(--lb-grey);opacity:.85}" +
        ".lb-who{display:flex;align-items:center;gap:10px;min-width:0}" +
        ".lb-name{font-size:16px;font-weight:600;color:var(--lb-ink);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        ".lb-name-wrap{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lb-cap{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        ".lb-cap{font-size:11.5px;color:var(--lb-grey);margin-top:1px}" +
        ".lb-sub{font-size:14px;font-weight:500;color:var(--lb-ink);opacity:.82;margin-top:2px;white-space:nowrap}" +
        ".lb-avph{width:30px;height:30px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--lb-head);font-size:13px;flex-shrink:0}" +
        ".lb-c{display:none;text-align:right;font-size:13.5px}" +

        ".lb-chgwrap{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0}" +
        ".lb-chg{display:flex;align-items:center;justify-content:flex-end;gap:8px;min-width:0}" +
        ".lb-chg{--pct-fs:19px}.lb-chg .lb-mono{min-width:96px;text-align:right}.lb-sp-l{display:block}.lb-sp-s{display:none}" +
                ".lb-act{display:flex;justify-content:center}" +


        ".lb-thead{display:none}" +
        ".lb-sortbtn{background:none;border:none;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer;min-height:44px;min-width:44px;padding:0 2px}" +
        "@media(min-width:441px){.lb-rank{font-size:clamp(12px,calc(8.3px + 0.834vw),19px);font-family:'JetBrains Mono',ui-monospace,monospace;white-space:nowrap}.lb-name{font-size:clamp(15px,calc(13.4px + 0.358vw),18px)}.lb-sub,.lb-c{font-size:clamp(13px,calc(11.95px + 0.238vw),15px);white-space:nowrap}.lb-chg{--pct-fs:clamp(14px,calc(15.53px - 0.119vw),15px)}.lb-pod-name{font-size:clamp(14px,calc(12.95px + 0.238vw),16px)}.lb-search input,.lb-sel select{font-size:clamp(13px,calc(12.47px + 0.119vw),14px)}}" +
"@media(max-width:440px){.lb-row{grid-template-columns:14px minmax(0,1fr) auto 44px;gap:2px 6px;padding:9px 0}.lb-who{gap:6px}.lb-name{font-size:15px}.lb-sub{font-size:13px}.lb-rank{font-size:12px}.lb-chg{gap:6px;--pct-fs:15px}.lb-chg .lb-mono{min-width:0}.lb-sp-l{display:none}.lb-sp-s{display:block}}" +
        "@media(max-width:380px){.lb-sp-s{display:none}}" +
        ".lb-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}" +
        "@media(min-width:441px) and (max-width:479px){.lb-sp-l{display:none}.lb-sp-s{display:block}}" +
        "@media(min-width:441px) and (max-width:768px){.lb-avg .lb-cap{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}" +
        ".lb-apy{display:none!important}@media(min-width:820px){.lb-apy{display:block!important}.lb-apym{display:none}.lb-row,.lb-thead{grid-template-columns:44px minmax(0,1.6fr) 120px 90px 230px 44px}.lb-c{display:block}.lb-sub{display:none}" +
        ".lb-thead{display:grid;gap:10px;padding:0 4px;background:var(--lb-head);font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.06em;color:var(--lb-grey);text-transform:uppercase;align-items:center}.lb-thead .r{text-align:right;display:flex;justify-content:flex-end;align-items:center}.lb-thead span{display:flex;align-items:center;min-height:44px}}" +
        ".lb-skel{height:14px;border-radius:999px;background:var(--lb-head);animation:lbp 1.2s ease-in-out infinite}" +
        "@keyframes lbp{0%,100%{opacity:.55}50%{opacity:1}}" +
        ".lb-state{padding:36px 16px;text-align:center}" +
        ".lb-demo{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:16px 2px 0;font-size:11.5px;color:var(--lb-grey)}" +
        ".lb-demo button{min-height:44px;padding:0 10px;border-radius:999px;border:1px solid var(--lb-stone);background:transparent;color:var(--lb-ink);font-size:12px;cursor:pointer;font-family:'Schibsted Grotesk',system-ui,sans-serif}" +
        ".lb-demo button[aria-pressed=true]{background:var(--lb-ink);color:var(--lb-paper)}" +
        ".lb-open{cursor:pointer}.lb-open:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-pd{padding:4px 0 24px}.lb-pd-back{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 10px 0 4px;margin-left:-4px;border:1px solid transparent;border-radius:2px;background:transparent;color:var(--lb-ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer}" +
        ".lb-pd-back:focus-visible,.lb-pd-ranges button:focus-visible,.lb-pd-copy:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-pd-head{display:flex;align-items:center;gap:14px;margin:10px 0 18px}.lb-pd-name{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-weight:500;font-size:clamp(28px,calc(22px + 1.6vw),40px);line-height:1.05;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        ".lb-pd-wallet{font-size:12px;color:var(--lb-grey);margin-top:4px}" +
        ".lb-pd-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--lb-stone);border-left:1px solid var(--lb-stone)}" +
        "@media(min-width:820px){.lb-pd-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}" +
        ".lb-pd-kpi{display:flex;flex-direction:column;gap:4px;padding:14px;border-right:1px solid var(--lb-stone);border-bottom:1px solid var(--lb-stone);min-width:0}.lb-pd-kpi>span:first-child{font-size:12.5px;color:var(--lb-grey)}" +
        ".lb-pd-kpi b{font-size:clamp(18px,calc(15px + .7vw),24px);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        ".lb-pd-sec{border-top:1px solid var(--lb-stone);margin-top:22px;padding-top:16px}.lb-pd-h2{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-weight:500;font-size:clamp(22px,calc(18px + 1vw),30px);margin:0 0 10px;line-height:1.1}" +
        ".lb-pd-sechead{display:flex;align-items:center;justify-content:space-between;gap:10px}.lb-pd-sechead .lb-pd-h2{margin:0}" +
        ".lb-pd-ranges{display:flex;border:1px solid var(--lb-fieldb);border-radius:2px;padding:2px}.lb-pd-ranges button{position:relative;flex:1;min-height:30px;padding-top:0;padding-bottom:0;border:none;border-radius:2px;background:transparent;color:var(--lb-grey);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}" +
        ".lb-pd-ranges button.on{background:var(--lb-ink);color:var(--lb-paper)}" +
        ".lb-pd-chg{margin:12px 0 6px;--pct-fs:18px}.lb-pd-axis{display:flex;justify-content:space-between;font-size:11.5px;color:var(--lb-grey);margin-top:4px}" +
        ".lb-pd-copy{min-height:44px;padding:0 14px;border:1px solid var(--lb-fieldb);border-radius:2px;background:transparent;color:var(--lb-ink);font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}" +
        ".lb-cpy{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:2px;background:transparent;color:var(--lb-ink);cursor:pointer;padding:0}.lb-cpy:hover{background:var(--lb-head)}.lb-cpy:focus-visible{outline:2px solid var(--lb-focus);outline-offset:-2px}" +
        ".lb-pd-ranges button::after{content:'';position:absolute;left:0;right:0;top:-7px;bottom:-7px}.lb-pd-modes{margin-bottom:14px}" +
        ".lb-pd-head{flex-wrap:wrap}.lb-pd-head>div:nth-child(2){flex:1}.lb-pd-acts{display:flex;gap:8px;margin-left:auto}@media(max-width:600px){.lb-pd-acts{width:100%}}" +
        ".lb-pd-sm{position:relative;min-height:28px;padding:4px 10px;line-height:18px;font-size:12.5px}.lb-pd-sm::after{content:'';position:absolute;left:-3px;right:-3px;top:-8px;bottom:-8px}" +
        ".lb-pd-wallet{display:flex;align-items:center;gap:2px}.lb-pd-wcopy{position:relative;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin:-6px 0;border:0;border-radius:2px;background:transparent;color:var(--lb-grey);cursor:pointer;padding:0}.lb-pd-wcopy::after{content:'';position:absolute;inset:-10px}.lb-pd-wcopy:hover{color:var(--lb-ink)}.lb-pd-wcopy:focus-visible,.lb-pd-sm:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-pd-bal{margin:2px 0 16px}.lb-pd-balv{font-size:clamp(36px,calc(28px + 2.2vw),56px);font-weight:600;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.lb-pd-balc{font-size:14px;margin-top:8px;display:flex;align-items:center;gap:10px;white-space:nowrap;min-height:20px}.lb-pd-bald{color:var(--lb-grey);font-size:12.5px}" +
        ".lb-pd-ex{display:inline-flex;align-items:center;height:22px;padding:0 8px;border:1px solid var(--lb-fieldb);border-radius:2px;font-size:11.5px;font-weight:600;color:var(--lb-grey);white-space:nowrap}" +
        ".lb-pd-legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:13px}.lb-pd-legend span{display:inline-flex;align-items:center;gap:6px}.lb-pd-legend i{width:10px;height:10px;border-radius:1px}" +
        ".lb-pd-subt{margin:6px 0 10px;font-size:13.5px;color:var(--lb-grey)}.lb-pd-ef{position:relative}.lb-pd-efpt{position:absolute;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:999px;background:var(--lb-ink);color:var(--lb-paper);font-size:11px;display:inline-flex;align-items:center;justify-content:center}" +
        ".lb-pd-cards{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}@media(min-width:820px){.lb-pd-cards{grid-template-columns:repeat(3,minmax(0,1fr))}}.lb-pd-card{display:flex;flex-direction:column;gap:4px;padding:14px;border:1px solid var(--lb-stone);border-radius:2px;font-size:13px;color:var(--lb-grey)}.lb-pd-card>b{color:var(--lb-ink);font-size:15px}.lb-pd-card div{margin-top:6px}.lb-pd-card div b{color:var(--lb-ink);font-size:20px}" +
        ".lb-pd-legend+*,.lb-pd-ranges button:focus-visible{}" +
        ".lb-namebtn{display:block;max-width:100%;padding:0;margin:0;border:0;background:transparent;font-family:inherit;text-align:left;cursor:pointer}.lb-namebtn:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}.lb-cpyc{display:flex;justify-content:center}" +
        ".lb-pd-name{white-space:normal!important;overflow-wrap:anywhere;outline:none}.lb-pd-kpi b.lb-pd-wrap{white-space:normal;overflow-wrap:anywhere}" +
        ".lb-pd-scrub{position:relative;touch-action:pan-y;cursor:crosshair}.lb-pd-scrub:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}.lb-pd-dot{position:absolute;width:12px;height:12px;border-radius:999px;transform:translate(-50%,-50%);box-shadow:0 0 0 2px var(--lb-paper);pointer-events:none}" +
        ".lb-pd-tip{position:absolute;top:-6px;transform:translate(-50%,-100%);background:var(--lb-ink);color:var(--lb-paper);font-size:12px;padding:4px 8px;border-radius:2px;white-space:nowrap;pointer-events:none}.lb-pd-chart{padding-top:30px}" +
        ".lb-pd-legend{align-items:center}.lb-pd-solid{width:14px!important;height:0!important;border-top:2px solid currentColor}.lb-pd-am{position:relative}.lb-pd-ambtn,.lb-pd-chip{position:relative;min-height:28px;padding:4px 10px;line-height:18px;border:1px solid var(--lb-fieldb);border-radius:2px;background:transparent;color:var(--lb-ink);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.lb-pd-ambtn::after,.lb-pd-chip::after{content:'';position:absolute;left:-3px;right:-3px;top:-8px;bottom:-8px}.lb-pd-chip{font-weight:500}.lb-pd-chip span{color:var(--lb-grey)}.lb-pd-ambtn[aria-expanded=true]{background:var(--lb-ink);color:var(--lb-paper)}.lb-pd-ambtn:focus-visible,.lb-pd-chip:focus-visible,.lb-pd-amenu button:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-pd-amenu{position:absolute;left:0;bottom:calc(100% + 6px);z-index:20;min-width:200px;padding:4px;background:var(--lb-paper);border:1px solid var(--lb-fieldb);border-radius:2px;box-shadow:0 8px 24px rgba(0,0,0,.18);display:flex;flex-direction:column}.lb-pd-amenu button{display:grid;grid-template-columns:20px minmax(0,1fr) 16px 16px;align-items:center;gap:10px;min-height:44px;padding:0 10px;border:0;border-radius:2px;background:transparent;color:var(--lb-ink);font:inherit;font-size:13.5px;text-align:left;cursor:pointer}.lb-pd-amenu button:hover{background:var(--lb-head)}.lb-pd-amenu img{border-radius:999px;display:block}.lb-pd-chk{font-weight:700;text-align:center}" +
        ".lb-pd-dash{width:14px!important;height:0!important;border-top:2px dashed currentColor}" +
        ".lb-pd-efwrap{display:grid;grid-template-columns:18px 40px minmax(0,1fr);gap:4px}.lb-pd-efsvg{height:220px}.lb-pd-yt .efm{display:none}.lb-pd-eftip{transform:translateY(calc(-100% - 14px))}.lb-pd-eftip.r{left:auto;right:0}.lb-pd-eftip.l{left:0}.lb-pd-efpt:focus-visible{outline:2px solid var(--lb-focus);outline-offset:3px}@media(max-width:600px){.lb-pd-efsvg,.lb-pd-yt{height:140px!important}.lb-pd-yt .efd,.lb-pd-xt .efd{display:none}.lb-pd-yt .efm{display:block}.lb-pd-efwrap{grid-template-columns:16px 36px minmax(0,1fr)}}.lb-pd-yt{position:relative;height:220px;font-size:11px;color:var(--lb-grey)}.lb-pd-yt span{position:absolute;right:2px;transform:translateY(-50%)}.lb-pd-xt{position:relative;height:16px;margin-top:4px;font-size:11px;color:var(--lb-grey)}.lb-pd-xt span{position:absolute;transform:translateX(-50%)}.lb-pd-ylab{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font-size:11.5px;color:var(--lb-grey)}.lb-pd-xlab{text-align:center;font-size:11.5px;color:var(--lb-grey);margin-top:6px}" +
        ".lb-pd-ef .lb-pd-efpt{width:auto;height:auto;background:transparent;color:var(--lb-ink);display:flex;align-items:center;gap:6px;transform:translate(-6px,-50%);font-size:12px;font-weight:600;white-space:nowrap}.lb-pd-ef .lb-pd-efr{flex-direction:row-reverse;transform:translate(calc(-100% + 6px),-50%)}.lb-pd-efpt i{width:12px;height:12px;border-radius:999px;flex-shrink:0;box-shadow:0 0 0 2px var(--lb-paper)}" +
        ".lb-pd-cardh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0!important}.lb-pd-cardh b{color:var(--lb-ink);font-size:15px}" +
        ".lb-pd-alloc{display:flex;flex-direction:column;gap:16px;margin-top:14px}@media(min-width:820px){.lb-pd-alloc{flex-direction:row;align-items:center;gap:40px}.lb-pd-list{flex:1}}" +
        ".lb-pd-donut{position:relative;width:140px;height:140px;align-self:center}.lb-pd-donut-c{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center}.lb-pd-donut-c b{font-size:20px}.lb-pd-donut-c span{font-size:12px;color:var(--lb-grey)}" +
        ".lb-pd-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}.lb-pd-list li{display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;align-items:center;gap:10px;min-height:44px;padding:0 8px;border-radius:2px;cursor:pointer;font-size:13.5px;transition:opacity .15s,background .15s}.lb-pd-list li.hot{background:var(--lb-head)}.lb-pd-list li.dim{opacity:.55}.lb-pd-list li.na,.lb-pd-slice.na{cursor:default}.lb-pd-list li:focus-visible{outline:2px solid var(--lb-focus);outline-offset:2px}" +
        ".lb-pd-list img{border-radius:999px;display:block}.lb-pd-ph{width:24px;height:24px;border-radius:999px;background:transparent;font-size:10px;display:inline-flex;align-items:center;justify-content:center}.lb-pd-slice{cursor:pointer;outline:none;transition:stroke-width .15s,stroke-opacity .15s}.lb-pd-slice:focus-visible{stroke-width:22px}" +
        ".lb-pd-t{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lb-pd-w{font-size:12px;min-width:44px;text-align:right}.lb-pd-v{color:var(--lb-grey);font-size:12px;min-width:72px;text-align:right}" +
        ".lb-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--lb-ink);color:var(--lb-paper);padding:10px 16px;border-radius:12px;font-size:13px;z-index:60;max-width:90vw}" +
        ""


      }</style>

      <div className="lb-wrap">
        <nav className="lb-nav" aria-label="Main">
          {["PORTFOLIO", "ASSETS", "LEADERBOARD", "DELEGATES", "RESEARCH", "ABOUT", "PRO"].map((n) => (
            <span key={n} style={n === "LEADERBOARD" ? { color: "var(--lb-blueval)", borderBottom: "2px solid var(--lb-blueval)" } : { color: "var(--lb-grey)" }}>{n}</span>
          ))}
        </nav>
        <main>
        {openPf && openAsset && PFDATA.P[openPf] ? <AssetsView.Embed ticker={openAsset} label={openPf} tickers={PFDATA.P[openPf].al.map((x) => x[0]).filter((t) => AssetsView.has(t))} onBack={() => { setRestoreAsset(openAsset); setOpenAsset(null); }} /> : openPf && ROWS.find((x) => x.name === openPf) ? <PortfolioDetail r={ROWS.find((x) => x.name === openPf) as Row} onBack={closePortfolio} upC={upC} downC={downC} onCopy={() => setToast("Prototype – not functional")} onAsset={(t) => { setRestoreAsset(null); setOpenAsset(t); }} restore={restoreAsset} onToast={(m) => setToast(m)} /> : <>
          <h1 className="lb-sr">Leaderboard</h1>

        {demo === "data" && (
          <section className="lb-card lb-podium" aria-label="Top 3 portfolios">
            {podium.map((p) => {
              const first = p.rank === 1;
              const h = p.rank === 1 ? 96 : p.rank === 2 ? 66 : 48;
              const size = first ? 76 : 58;
              return (
                <div key={"slot" + p.rank} className={"lb-pod lb-p" + p.rank + (first ? " lb-first" : "")}>
                  <div key={p.name + "@" + period} className="lb-podp lb-open" role="link" tabIndex={0} data-pf={p.name} aria-label={p.name} onClick={() => openPortfolio(p.name)} onKeyDown={pfKey(p.name)}>
                    {first && <span className="lb-crown">TOP</span>}
                    <span className="lb-podav"><Avatar src={p.img} bg={p.bg} size={size} name={p.name} /></span>
                    <div className="lb-pod-name" title={p.name}>{p.name}</div>
                    <div style={{ marginTop: 2 }}><Pct v={p.chg} anim /></div>
                  </div>
                  <div className="lb-step" style={{ height: h }}>
                    <span className="lb-step-n">{p.rank}</span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        <section className="lb-card" style={{ overflow: "hidden" }} role="table" aria-label="Leaderboard" aria-busy={demo === "loading"}>
          <div className="lb-bar">
                        <label className="lb-sel">
              <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Change period</span>
              <select value={period} onChange={(e: ChangeEvent<HTMLSelectElement>) => changePeriod(e.target.value as Period)}>
                {PERIODS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
              </select>
              <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </label>
            <div className="lb-search">
              <svg width={14} height={14} viewBox="0 0 16 16" aria-hidden="true"><circle cx={7} cy={7} r={5} fill="none" stroke="currentColor" strokeWidth={1.6} /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" /></svg>
              <input ref={searchRef} type="search" placeholder="Search name" aria-label="Search name" value={q}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Escape") { e.preventDefault(); clearSearch(); } }} />
              {q && <button type="button" aria-label="Clear search" onClick={clearSearch}>×</button>}
            </div>
          </div>
          <div className="lb-thead" role="row">
            <span role="columnheader">Rank</span>
            <span role="columnheader">Wallet</span>
            <span className="r" role="columnheader">Portfolio Value</span>
            <span className="r" role="columnheader">APY</span>
            <span className="r" role="columnheader" aria-sort="descending">Performance</span>
            <span role="columnheader"><span className="lb-sr">Copy</span></span>
          </div>

          {demo === "loading" && [0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="lb-row" style={{ cursor: "default" }} aria-hidden="true">
              <div className="lb-skel" style={{ width: 16 }} />
              <div className="lb-who"><span className="lb-skel" style={{ width: 30, height: 30 }} /><span className="lb-skel" style={{ width: "60%" }} /></div>
              <div className="lb-skel" style={{ width: 90 }} />
              <div />
            </div>
          ))}
          {demo === "empty" && (
            <div className="lb-state">
              <div style={{ fontFamily: "'Bodoni Moda',Georgia,serif", fontSize: 22 }}>No portfolios yet</div>
            </div>
          )}
          {demo === "error" && (
            <div className="lb-state" role="alert">
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Couldn’t load the leaderboard.</div>
              <button type="button" className="lb-cta" onClick={retry}>Retry</button>
            </div>
          )}
          {demo === "data" && (
            <>
              <div className="lb-list">
              {(q.trim() ? ranked.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())) : rows).map((r) => row(r, false))}
              {q.trim() !== "" && !ranked.some((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())) && <div className="lb-state" style={{ padding: "24px 8px" }}>No portfolio found</div>}
              </div>
              {!q.trim() && row({ rank: "Ø", name: AVG.name, tvl: AVG.tvl, chg: avgChg }, true)}
            </>
          )}
        </section>

        <div className="lb-demo" aria-label="Demo state">
          <span>Demo state:</span>
          {(["data", "loading", "empty", "error"] as Demo[]).map((d) => (
            <button key={d} type="button" aria-pressed={demo === d} onClick={() => setDemo(d)}>{d}</button>
          ))}
        </div>

        <p style={{ fontSize: 11.5, color: "var(--lb-grey)", lineHeight: 1.5, margin: "14px 2px 0" }}>
          Preview. Names, pictures, Portfolio Value and 24h / 7 days / 1 month changes are from markowitz.finance/leaderboard (21 Dec 2026, top 20). 3-month changes and sparkline shapes are example data.
        </p>
        </>}
        </main>
      </div>

      {toast && <div className="lb-toast" role="status">{toast}</div>}
    </div>
  );
}

return App;
})();

// ===== AccountView (unchanged source, wrapped in its own scope) =====
const AccountView = (() => {

const C = {
  blue: "#2b4c8c",
  blueTint: "#7f9ac7",
  blueDeep: "var(--mkz-bluedeep)",
  ochre: "#d4a21a",
  ochreLight: "#e8c766",
  ochreText: "var(--mkz-ochretext)",
  ink: "var(--mkz-ink)",
  paper: "var(--mkz-paper)",
  linen: "var(--mkz-linen)",
  stone: "var(--mkz-stone)",
  grey: "var(--mkz-grey)",
  offSwitch: "var(--mkz-off)",
  white: "var(--mkz-card)",
  pos: "var(--mkz-pos)",
  neg: "var(--mkz-neg)",
  field: "var(--mkz-field)",
  tile: "var(--mkz-tile)",
  track: "var(--mkz-track)",
  blueVal: "var(--mkz-blueval)",
  cashLine: "var(--mkz-cashline)",
  onOchre: "#141414",
  soft: "var(--mkz-soft)",
  onBlue: "var(--mkz-onblue)",
  blueLine: "var(--mkz-blueline)",
};
const F = {
  head: "'Bodoni Moda','Bodoni 72',Didot,Georgia,serif",
  body: "'Schibsted Grotesk',system-ui,-apple-system,'Segoe UI',sans-serif",
  mono: "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
};

const usd = (n: number, d: number = 2): string =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (n: number, d: number = 2): string => (n >= 0 ? "+" : "\u2212") + usd(Math.abs(n), d);
const pct = (n: number, d: number = 1): string => {
  const a = Math.abs(n).toFixed(d);
  if (Number(a) === 0) return a + "%";
  return (n >= 0 ? "+" : "\u2212") + a + "%";

};
const tone = (n: number): string => (n > 0 ? C.pos : n < 0 ? C.neg : C.grey);
const keyAct = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

type Range = "1D" | "1W" | "1M" | "1Y" | "Max";
type Dim = "Asset" | "Asset class" | "Region" | "Sector";
type Tab = "Portfolio" | "Cash";
type Filter = "All" | "Portfolio" | "Cash";

type Holding = {
  id: string;
  name: string;
  cls: string;
  region: string;
  sector: string;
  target: number;
  actual: number;
  chg: Record<Range, number>;
};

const HOLDINGS: Holding[] = [
  { id: "SOL", name: "Solana", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 20, actual: 22.4, chg: { "1D": 1.8, "1W": 4.2, "1M": 6.5, "1Y": 38.0, Max: 61.0 } },
  { id: "BTC", name: "Bitcoin", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 20, actual: 18.1, chg: { "1D": 0.6, "1W": 1.9, "1M": 3.1, "1Y": 24.0, Max: 52.0 } },
  { id: "ETH", name: "Ether", cls: "Crypto", region: "Crypto-native", sector: "Crypto assets", target: 12, actual: 12.6, chg: { "1D": 1.1, "1W": 2.8, "1M": -2.4, "1Y": 12.0, Max: 19.0 } },
  { id: "NVDAx", name: "Tokenized NVIDIA", cls: "Tokenized stocks", region: "United States", sector: "Technology", target: 10, actual: 9.8, chg: { "1D": -0.4, "1W": 1.2, "1M": 4.8, "1Y": 32.0, Max: 58.0 } },
  { id: "AAPLx", name: "Tokenized Apple", cls: "Tokenized stocks", region: "United States", sector: "Technology", target: 6, actual: 6.2, chg: { "1D": 0.2, "1W": 0.8, "1M": 1.9, "1Y": 14.0, Max: 22.0 } },
  { id: "T-BILL", name: "Tokenized T-bills", cls: "Bonds", region: "United States", sector: "Government debt", target: 15, actual: 14.2, chg: { "1D": 0.0, "1W": 0.1, "1M": 0.3, "1Y": 3.9, Max: 5.6 } },
  { id: "GOLD", name: "Tokenized gold", cls: "Commodities", region: "Global", sector: "Gold", target: 10, actual: 9.4, chg: { "1D": 0.3, "1W": -0.5, "1M": 2.2, "1Y": 19.0, Max: 30.0 } },
  { id: "USDC", name: "USD stablecoin", cls: "Cash", region: "United States", sector: "Cash", target: 7, actual: 7.3, chg: { "1D": 0, "1W": 0, "1M": 0, "1Y": 0, Max: 0 } },
];

const PORTFOLIO_TOTAL = 36820.45;

const BAND = 2.0;
const CASH_BALANCE = 12480;
const CASH_APY = 4.1;
const WALLET_BALANCE = 20000;
const NET_FEE = 0.01;
const MAX_SLIPPAGE = 0.5; // example max slippage tolerance for Balance, in %
const DAYS_ELAPSED = 8;
const DAYS_IN_MONTH = 31;
const WALLET = "7xKq\u20269fPa";

const RANGE_CFG: Record<Range, { n: number; ret: number; vol: number; seed: number; stepMs: number; fee: number }> = {
  "1D": { n: 23, ret: 0.0062, vol: 0.008, seed: 11, stepMs: 3600000, fee: 1 / 365 },
  "1W": { n: 28, ret: 0.0187, vol: 0.016, seed: 23, stepMs: 6 * 3600000, fee: 7 / 365 },
  "1M": { n: 30, ret: 0.0324, vol: 0.028, seed: 37, stepMs: 86400000, fee: 1 / 12 },
  "1Y": { n: 52, ret: 0.184, vol: 0.05, seed: 41, stepMs: 7 * 86400000, fee: 1 },
  Max: { n: 78, ret: 0.279, vol: 0.07, seed: 59, stepMs: 7 * 86400000, fee: 1.5 },
};

function makeSeries(cfg: { n: number; ret: number; vol: number; seed: number }, end: number): number[] {
  let s = cfg.seed;
  const rnd = (): number => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const noise: number[] = [0];
  for (let i = 1; i <= cfg.n; i++) noise.push(noise[i - 1] + (rnd() - 0.5));
  const last = noise[cfg.n];
  const start = end / (1 + cfg.ret);
  return noise.map((v, i) => start * (1 + (v - (i / cfg.n) * last) * cfg.vol + cfg.ret * (i / cfg.n)));
}

// Example cash balance history. Yield accrues hourly at the example APY. Example deposits and withdrawals
// (hours before the end date, Dec 8 2026 12:00) are added as steps. Every flow here also appears in Activity.
// The Dec 1 auto-invest moves −$41.65 from Cash to Portfolio: an internal step on both series (reviewer option 1).
// The Dec 1 interest payout is informational only (interest already accrues in the balance), so it is not a step.
type Flow = { h: number; a: number; title: string; sub: string; internal?: boolean };
const DEP = { title: "Deposit to Cash", sub: "From wallet, USD stablecoin" };
const WDR = { title: "Withdrawal from Cash", sub: "To wallet" };
const FLOWS: Flow[] = [
  { h: 6, a: 120, ...DEP },
  { h: 17, a: -60, ...WDR },
  { h: 54, a: 1000, ...DEP },
  { h: 492, a: -300, ...WDR },
  { h: 1300, a: -800, ...WDR },
  { h: 2900, a: 1500, ...DEP },
  { h: 5200, a: -1200, ...WDR },
  { h: 9000, a: 1800, ...DEP },
  { h: 169, a: -41.65, title: "Auto-invest yield", sub: "Moved to Portfolio", internal: true },
];
type FlowStep = { i: number; a: number; h: number; title?: string; internal?: boolean };
// Example portfolio flows (hours before Dec 8 2026 12:00). Both are Activity rows.
// Deposit to Portfolio is external. Auto-invest yield is an internal Cash → Portfolio transfer.
const PFLOWS: FlowStep[] = [
  { i: 0, h: 169, a: 41.65, title: "Auto-invest yield", internal: true },
  { i: 0, h: 336, a: 2500, title: "Deposit to Portfolio", internal: false },
];
function stepIndexOf(range: Range, h: number): number {
  const cfg = RANGE_CFG[range];
  const stepH = cfg.stepMs / 3600000;
  const span = cfg.n * stepH;
  if (!(h < span - 1e-9)) return -1;
  // A flow is placed on the first sample at or after its time, so a flow exactly on a sample (Nov 24, 12:00) sits on that sample.
  return Math.min(cfg.n, Math.max(1, Math.ceil((span - h) / stepH - 1e-9)));
}
function portfolioFlows(range: Range): FlowStep[] {
  return PFLOWS.map((f) => ({ ...f, i: stepIndexOf(range, f.h) })).filter((f) => f.i > 0);
}
// Wraps tooltip content and shifts it horizontally so it stays inside the chart card on narrow screens.
function TipShift({ x, children, style }: { x: number; children: ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [dx, setDx] = useState<number>(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.getBoundingClientRect !== "function") return;
    const chart = el.closest(".mkz-vchart") as HTMLElement | null;
    if (!chart) return;
    const card = (chart.closest(".mkz-vc") as HTMLElement | null) || chart;
    const cr = card.getBoundingClientRect();
    const tr = el.getBoundingClientRect();
    let shift = 0;
    if (tr.left < cr.left + 6) shift = cr.left + 6 - tr.left;
    else if (tr.right > cr.right - 6) shift = cr.right - 6 - tr.right;
    if (Math.abs(shift) > 0.5) setDx((d) => d + shift);
  }, [x]);
  return (
    <span ref={ref} style={{ display: "block", position: "relative", left: dx, ...style }}>
      {children}
    </span>
  );
}

type FlowAt = (i: number) => number;
type MarkerGroup = { i: number; kind: "cash" | "port"; net: number; text: string; items: FlowStep[] };
function makeCashSeries(range: Range): { ser: number[]; steps: FlowStep[] } {
  const cfg = RANGE_CFG[range];
  const stepH = cfg.stepMs / 3600000;
  const span = cfg.n * stepH;
  const ev = FLOWS.filter((e) => e.h < span - 1e-9);
  const r = CASH_APY / 100 / 365 / 24;
  const steps: FlowStep[] = [];
  const sim = (s0: number, rec: boolean): number[] => {
    let c = s0;
    const out: number[] = [c];
    let prevH = span;
    for (let i = 1; i <= cfg.n; i++) {
      const h = span - i * stepH;
      c = c * (1 + r * stepH);
      ev.forEach((e) => {
        if (e.h < prevH - 1e-9 && e.h >= h - 1e-9) {
          c += e.a;
          if (rec) steps.push({ i, a: e.a, h: e.h, title: e.title, internal: e.internal });
        }
      });
      prevH = h;
      out.push(c);
    }
    return out;
  };
  let lo = 0;
  let hi = 50000;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (sim(m, false)[cfg.n] < CASH_BALANCE) lo = m;
    else hi = m;
  }
  const out = sim((lo + hi) / 2, true);
  out[cfg.n] = CASH_BALANCE;
  return { ser: out, steps };
}

const RANGE_PHRASE: Record<Range, string> = { "1D": "last 24 hours", "1W": "last 7 days", "1M": "last 30 days", "1Y": "last year", Max: "all time" };

const END_DATE = new Date(2026, 11, 8, 12, 0, 0).getTime();
function labelFor(range: Range, i: number): string {
  const cfg = RANGE_CFG[range];
  const d = new Date(END_DATE - (cfg.n - i) * cfg.stepMs);
  if (range === "1D") return (d.getDate() === new Date(END_DATE).getDate() ? "Today " : "Yesterday ") + d.getHours().toString().padStart(2, "0") + ":00";
  if (range === "1W") return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + d.getHours().toString().padStart(2, "0") + ":00";
  if (range === "1M") return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function dateOf(h: number): string {
  const d = new Date(END_DATE - h * 3600000);
  const base = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return d.getFullYear() === 2026 ? base : base + ", " + d.getFullYear();
}
function wrapLabel(s: string, max: number): string[] {
  const words: string[] = [];
  s.split(" ").forEach((w) => {
    if (w.length > max && w.indexOf("-") > 0) {
      const p = w.split("-");
      p.forEach((x, i) => words.push(i < p.length - 1 ? x + "-" : x));
    } else words.push(w);
  });
  const lines: string[] = [];
  let cur = "";
  words.forEach((w) => {
    const j = cur === "" ? "" : cur.slice(-1) === "-" ? "" : " ";
    if ((cur + j + w).length <= max) cur = cur + j + w;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  });
  if (cur) lines.push(cur);
  if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(" "));
  return lines.map((l) => (l.length > max ? l.slice(0, max - 1) + "\u2026" : l));
}

const PAYOUTS = [
  { m: "Nov 2026", paid: "Dec 1", avg: 11900, rate: 4.2 },
  { m: "Oct 2026", paid: "Nov 1", avg: 11200, rate: 3.9 },
  { m: "Sep 2026", paid: "Oct 1", avg: 10400, rate: 4.4 },
  { m: "Aug 2026", paid: "Sep 1", avg: 9600, rate: 4.0 },
  { m: "Jul 2026", paid: "Aug 1", avg: 9100, rate: 3.7 },
  { m: "Jun 2026", paid: "Jul 1", avg: 8500, rate: 3.5 },
].map((p) => ({ ...p, amt: (p.avg * p.rate) / 100 / 12 }));

type Tx = { id: number; h: number; kinds: Filter[]; title: string; sub: string; amount: number | null; tag: string; transfer?: boolean; flow?: boolean; interest?: boolean };
const ACTIVITY: Tx[] = (
  [
    { h: 72, kinds: ["Portfolio"], title: "Rebalanced", sub: "Solana sold, T-bills bought", amount: null, tag: "Portfolio" },
    { h: 120, kinds: ["Portfolio"], title: "Fee yield credited", sub: "Trading fees, example", amount: 38.4, tag: "Portfolio" },
    { h: 168, kinds: ["Cash"], title: "Interest payout", sub: "Nov 2026, accrued daily", amount: PAYOUTS[0].amt, tag: "Cash", interest: true },
    { h: 169, kinds: ["Portfolio", "Cash"], title: "Auto-invest yield", sub: "Payout moved at target weights", amount: PAYOUTS[0].amt, tag: "Cash \u2192 Portfolio", transfer: true },
    { h: 336, kinds: ["Portfolio"], title: "Deposit to Portfolio", sub: "Swapped into target weights", amount: 2500, tag: "Portfolio", flow: true },
    { h: 624, kinds: ["Portfolio"], title: "Fee yield credited", sub: "Trading fees, example", amount: 52.1, tag: "Portfolio" },
    ...FLOWS.filter((f) => !f.internal).map((f) => ({ h: f.h, kinds: ["Cash"] as Filter[], title: f.title, sub: f.sub, amount: f.a, tag: "Cash", flow: true })),
  ] as Omit<Tx, "id">[]
)
  .sort((x, y) => x.h - y.h)
  .map((t, i) => ({ ...t, id: i + 1 }));

const SLICE_COLORS = [C.blue, C.ochre, C.blueTint, C.ochreText, C.blueDeep, C.ochreLight, C.grey, "#7d8f6a", "#b5654a", "#4f7f8f"];
const OTHER_COLOR = C.stone;

const NAV = ["Portfolio", "Assets", "Leaderboard", "Delegates", "Research", "About", "Pro"];

const cardStyle: CSSProperties = { background: C.white, border: "1px solid " + C.linen, borderRadius: 16, padding: 16 };
const labelStyle: CSSProperties = { fontFamily: F.mono, fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: C.grey };

function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...cardStyle, ...style }}>{children}</div>;
}

function Seg({ options, value, onChange, dark, fit, label, pv, wrap, tall }: { options: string[]; value: string; onChange: (v: string) => void; dark?: boolean; fit?: boolean; label?: string; pv?: boolean; wrap?: boolean; tall?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent, idx: number) => {
    const len = options.length;
    let n = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (idx + 1) % len;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (idx - 1 + len) % len;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = len - 1;
    else return;
    e.preventDefault();
    onChange(options[n]);
    window.setTimeout(() => {
      const el = ref.current ? (ref.current.querySelectorAll("button")[n] as HTMLElement | undefined) : undefined;
      if (el) el.focus();
    }, 0);
  };
  return (
    <div ref={ref} className={"mkz-seg" + (fit ? " mkz-fit" : "") + (pv ? " mkz-pv" : "") + (wrap ? " mkz-wrap" : "") + (tall ? " mkz-seg44" : "")} role="radiogroup" aria-label={label} style={{ background: dark ? "rgba(255,255,255,0.12)" : pv ? C.track : C.linen }}>
      {options.map((o, idx) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className={"mkz-segbtn" + (pv && on ? " mkz-pvon" : "")}
            onClick={() => onChange(o)}
            onKeyDown={(e) => onKey(e, idx)}
            style={{
              fontFamily: F.mono,
              border: "1px solid " + (on && !dark ? "var(--mkz-pborder)" : "transparent"),
              background: on ? (dark ? C.white : C.blue) : "transparent",
              color: on ? (dark ? C.blue : C.onBlue) : dark ? "rgba(255,255,255,0.9)" : C.grey,
            }}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Pill({ children, kind }: { children: ReactNode; kind?: "ochre" | "outline" | "linen" }) {
  const base: CSSProperties = { fontFamily: F.mono, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", borderRadius: 999, padding: "3px 8px", whiteSpace: "nowrap" };
  if (kind === "ochre") return <span style={{ ...base, background: C.ochre, color: C.onOchre, fontWeight: 600 }}>{children}</span>;
  if (kind === "linen") return <span style={{ ...base, background: C.linen, color: C.grey }}>{children}</span>;
  return <span style={{ ...base, border: "1px solid " + C.ochre, color: C.ochreText, fontWeight: 600 }}>{children}</span>;
}

function Btn({ label, onClick, primary, dark, disabled, describedBy }: { label: string; onClick: () => void; primary?: boolean; dark?: boolean; disabled?: boolean; describedBy?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-describedby={describedBy}
      style={{
        flex: "1 1 120px",
        minHeight: 44,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        borderRadius: 12,
        padding: "12px 18px",
        fontFamily: F.body,
        fontSize: 14,
        fontWeight: 600,
        border: primary ? "1px solid var(--mkz-pborder)" : "1px solid var(--mkz-outline)",
        background: primary ? (dark ? C.white : C.blue) : "transparent",
        color: primary ? (dark ? C.blue : C.onBlue) : dark ? C.white : C.ink,
      }}
    >
      {label}
    </button>
  );
}

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} aria-disabled={disabled ? true : undefined} onClick={() => { if (!disabled) onChange(!on); }} style={{ width: 56, height: 44, border: "none", background: "transparent", cursor: disabled ? "default" : "pointer", position: "relative", flex: "0 0 auto", padding: 0 }}>
      <span style={{ position: "absolute", left: 6, top: 9, width: 44, height: 26, borderRadius: 999, background: on ? C.blue : C.offSwitch }} />
      <span style={{ position: "absolute", top: 12, left: on ? 27 : 9, width: 20, height: 20, borderRadius: 999, background: C.white }} />
    </button>
  );
}

function Note({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", border: "1px dashed " + C.ochre, borderRadius: 10, padding: "7px 10px", fontFamily: F.mono, fontSize: 12, lineHeight: 1.5, color: C.ochreText, background: "rgba(212,162,26,0.08)" }}>
      <span style={{ fontWeight: 600 }}>{n}</span>
      <span>{children}</span>
    </div>
  );
}

function Logo() {
  return <div style={{ width: 30, height: 30, borderRadius: 8, background: C.blue, color: C.onBlue, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.head, fontSize: 20, fontWeight: 500, lineHeight: 1 }}>M</div>;
}


function App() {
  const [tab, setTab] = useState<Tab>("Portfolio");
  const [range, setRange] = useState<Range>("1M");
  const [notes] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [modal, setModal] = useState<null | "Deposit" | "Withdraw" | "Balance">(null);
  const [target, setTarget] = useState<string>("Portfolio");
  const [amountText, setAmountText] = useState<string>("");
  const [sent, setSent] = useState<boolean>(false);
  const [fullBal, setFullBal] = useState<boolean>(false);
  const [dim, setDim] = useState<Dim>("Asset");

  const [hover, setHover] = useState<string | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const [otherOpen, setOtherOpen] = useState<boolean>(false);
  const [heroScrub, setHeroScrub] = useState<number | null>(null);
  const [metric, setMetric] = useState<string>("Value");
  const [tip, setTip] = useState<string | null>(null);
  const markerDown = useRef<{ x: number; y: number } | null>(null);
  const markerDragged = useRef<boolean>(false);
  useEffect(() => {
    const onMove = (e: globalThis.PointerEvent) => {
      const d = markerDown.current;
      if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) markerDragged.current = true;
    };
    window.addEventListener("pointermove", onMove, true);
    return () => window.removeEventListener("pointermove", onMove, true);
  }, []);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [autoInvest, setAutoInvest] = useState<boolean>(true);
  const [projAmt, setProjAmt] = useState<number>(CASH_BALANCE);
  const [horizon, setHorizon] = useState<string>("1Y");
  const [scenario, setScenario] = useState<string>("Base");
  const [filter, setFilter] = useState<Filter>("All");
  const [inlineVisible, setInlineVisible] = useState<boolean>(true);
  const actRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const balStatusRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [tallFrame, setTallFrame] = useState<boolean>(false);
  const [modalTop, setModalTop] = useState<number>(16);
  const [modalMaxH, setModalMaxH] = useState<number | null>(null);
  const [modalReady, setModalReady] = useState<boolean>(false);
  const visTopRef = useRef<number>(0);
  const hostScrollRef = useRef<{ w: Window; x: number; y: number } | null>(null);
  const visBottomRef = useRef<number>(0);
  const theme = useGrokTheme();
  const hostDark = theme.kind === "dark";

  useEffect(() => {
    const el = actRef.current;
    const byScroll = () => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      setInlineVisible(r.bottom > 0 && r.top < window.innerHeight);
    };
    if (!el || typeof IntersectionObserver === "undefined") {
      byScroll();
      window.addEventListener("scroll", byScroll, { passive: true, capture: true });
      return () => window.removeEventListener("scroll", byScroll, { capture: true });
    }
    let fired = false;
    const io = new IntersectionObserver((entries) => {
      fired = true;
      setInlineVisible(entries[0].isIntersecting);
    });
    io.observe(el);
    const timer = window.setTimeout(() => {
      if (!fired) {
        byScroll();
        window.addEventListener("scroll", byScroll, { passive: true, capture: true });
      }
    }, 1200);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", byScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    const check = () => {
      const doc = document.documentElement;
      setTallFrame(window.innerHeight >= doc.scrollHeight - 4 && doc.scrollHeight > 0);
    };
    check();
    window.addEventListener("resize", check);
    const t1 = window.setTimeout(check, 600);
    const t2 = window.setTimeout(check, 2000);
    return () => {
      window.removeEventListener("resize", check);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [tab, range, notes]);

  useEffect(() => {
    if (!modal) {
      setModalReady(false);
      return;
    }
    const root = rootRef.current;
    const o = openerRef.current;
    let placedTop: number | null = null;
    if (root && o && typeof o.getBoundingClientRect === "function") {
      const rr = root.getBoundingClientRect();
      const or = o.getBoundingClientRect();
      const mh = modalRef.current ? modalRef.current.offsetHeight : 480;
      const rootH = root.offsetHeight;
      // Visible viewport in root coordinates. In a tall frame the frame is as tall as the page, so the
      // visible area is the page itself; otherwise it is the window (or the visual viewport).
      const openerBottom = or.bottom - rr.top;
      // Visible slice of the page, in root coordinates. screen.height is the device screen even when the
      // page sits in a content-height iframe; the iframe offset in its parent gives the scrolled slice.
      // Tall frame: the visible height is the host viewport (the iframe itself is as tall as the page).
      let screenH = typeof screen !== "undefined" && screen.height > 0 ? screen.height : window.innerHeight;
      try {
        if (window.frameElement && window.parent && window.parent.innerHeight > 0) screenH = Math.min(screenH, window.parent.innerHeight);
      } catch {
        /* cross-origin host: keep screen height */
      }
      let visTop = 0;
      try {
        const fe = window.frameElement as HTMLElement | null;
        if (fe && fe.getBoundingClientRect) visTop = Math.max(0, -fe.getBoundingClientRect().top);
      } catch {
        visTop = 0;
      }
      // Dialog height is capped at 75% of the screen height.
      const visBottom0 = Math.min(rootH, visTop + screenH);
      // Cap so the dialog fits inside the visible slice with 8px margin top and bottom.
      const capH = Math.min(Math.round(screenH * 0.75), Math.max(160, Math.floor(visBottom0 - visTop - 16)));
      const h = Math.min(mh, capH);
      // Anchor the dialog bottom to the opener: top = openerBottom − h + 16, floored at the root top.
      let top = Math.max(0, openerBottom - h + 16);
      // Keep the dialog inside the visible slice when the anchor would push it past the bottom.
      const visBottom = Math.min(rootH, visTop + screenH);
      visTopRef.current = visTop;
      visBottomRef.current = visBottom;
      if (top + h > visBottom - 8) top = Math.max(visTop, visBottom - 8 - h);
      // Never place the dialog above the visible slice, otherwise scrollIntoView would scroll the host up.
      if (top < visTop + 8) top = visTop + 8;
      placedTop = top;
      setModalTop(top);
      setModalMaxH(capH);
    }
    // Position is known now: reveal the dialog, focus it without scrolling, then bring it into view if needed.
    setModalReady(true);
    const m = modalRef.current;
    if (m) {
      // Apply the computed top synchronously so the dialog is in place before focus/scrollIntoView.
      const wrap = m.parentElement;
      if (tallFrame && wrap && placedTop !== null) wrap.style.top = placedTop + "px";
      // Skip scrolling when the dialog is already fully inside the visible slice (no host scroll).
      if (typeof m.scrollIntoView === "function") {
        const mr = m.getBoundingClientRect();
        const rr2 = root ? root.getBoundingClientRect() : { top: 0 };
        const dTop = mr.top - rr2.top;
        // Tall frame: visible slice of the page comes from the iframe offset. Normal: the dialog is fixed, use the window.
        const vTop = tallFrame ? visTopRef.current : -rr2.top;
        const vBot = tallFrame ? visBottomRef.current : -rr2.top + window.innerHeight;
        const topInRoot = dTop;
        const inside = topInRoot >= vTop - 1 && topInRoot + mr.height <= vBot + 1;
        if (!inside && !tallFrame) m.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
    restoreHostScroll();
    const r1 = window.requestAnimationFrame(() => restoreHostScroll());
    const r2 = window.setTimeout(() => restoreHostScroll(), 60);
    const r3 = window.setTimeout(() => restoreHostScroll(), 250);
    return () => {
      window.cancelAnimationFrame(r1);
      window.clearTimeout(r2);
      window.clearTimeout(r3);
    };
  }, [modal, tallFrame]);

  // After confirming Balance, move focus to the status line.
  useEffect(() => {
    if (modal !== "Balance" || !sent) return;
    const el = balStatusRef.current;
    if (el) el.focus({ preventScroll: true });
  }, [modal, sent]);

  // Focus the dialog only after it is visible (modalReady), otherwise the browser refuses focus on a hidden element.
  useEffect(() => {
    if (!modal || !modalReady) return;
    const m = modalRef.current;
    if (m) m.focus({ preventScroll: true });
    restoreHostScroll();
    const t = window.setTimeout(() => restoreHostScroll(), 80);
    return () => window.clearTimeout(t);
  }, [modal, modalReady]);

  useEffect(() => {
    if (!modal) return;
    const body = document.body;
    const prev = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = prev;
    };
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (ev: { key: string }) => {
      if (ev.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const cfg = RANGE_CFG[range];
  const perf = useMemo(() => makeSeries(cfg, PORTFOLIO_TOTAL), [range]);
  const pFlows = useMemo(() => portfolioFlows(range), [range]);
  // Portfolio balance = performance curve shifted so that opening = closing − return − portfolio flows,
  // with each portfolio flow added as a step. The closing value is unchanged.
  const ser = useMemo(() => {
    const total = pFlows.reduce((a, f) => a + f.a, 0);
    return perf.map((v, i) => v - total + pFlows.filter((f) => f.i <= i).reduce((a, f) => a + f.a, 0));
  }, [perf, pFlows]);



  // ---------- exposure

  const groups = useMemo(() => {
    const m: Record<string, { v: number; t: number }> = {};
    HOLDINGS.forEach((h) => {
      const k = dim === "Asset" ? h.name : dim === "Asset class" ? h.cls : dim === "Region" ? h.region : h.sector;
      if (!m[k]) m[k] = { v: 0, t: 0 };
      m[k].v += h.actual;
      m[k].t += h.target;
    });
    return Object.keys(m)
      .map((k) => ({ k, v: m[k].v, t: m[k].t }))
      .sort((a, b) => (dim === "Asset" ? HOLDINGS.findIndex((h) => h.name === a.k) - HOLDINGS.findIndex((h) => h.name === b.k) : b.v - a.v));
  }, [dim]);
  const folded = groups.length > 8;
  const topGroups = folded && !otherOpen ? groups.slice(0, 7) : groups;
  const restGroups = folded ? groups.slice(7) : [];
  const sliceList = [
    ...topGroups.map((g, i) => ({ k: g.k, v: g.v, color: SLICE_COLORS[i % SLICE_COLORS.length], members: [g.k] })),
    ...(folded && !otherOpen ? [{ k: "Other", v: restGroups.reduce((a, g) => a + g.v, 0), color: OTHER_COLOR, members: restGroups.map((g) => g.k) }] : []),
  ];

  const onSliceClick = (k: string) => {
    if (k === "Other") {
      setOtherOpen(true);
      setHover(null);
      setPin(null);
      return;
    }
    toggle(k);
  };
  const hot = hover !== null ? hover : pin;
  const sliceIsHot = (s: { k: string; members: string[] }): boolean => hot !== null && (s.k === hot || s.members.indexOf(hot) >= 0);


  // ---------- hero stacked chart (portfolio + cash), coordinates in percent of the plot
  const cashModel = useMemo(() => makeCashSeries(range), [range]);
  const cashSer = cashModel.ser;
  const flowSteps = cashModel.steps;
  const sumUpTo = (list: FlowStep[], i: number, pred: (f: FlowStep) => boolean = () => true): number => list.filter((f) => f.i <= i && pred(f)).reduce((acc, f) => acc + f.a, 0);
  // Cash: cash net deposits (external only) and interest earned = Δbalance − all cash steps (external and the internal auto-invest −T).
  const netCum = cashSer.map((_, i) => sumUpTo(flowSteps, i, (f) => !f.internal));
  const cashAllCum = cashSer.map((_, i) => sumUpTo(flowSteps, i));
  const intCum = cashSer.map((v, i) => v - cashSer[0] - cashAllCum[i]);
  // Portfolio: flows (external deposit + internal auto-invest) and return = Δbalance − flows.
  const pFlowCum = ser.map((_, i) => sumUpTo(pFlows, i));
  const pRetCum = ser.map((v, i) => v - ser[0] - pFlowCum[i]);
  // Hero: external net deposits only; the internal Cash → Portfolio transfer nets to zero at total level.
  const extNetCum = cashSer.map((_, i) => netCum[i] + sumUpTo(pFlows, i, (f) => !f.internal));
  const byOldest = (a: FlowStep, b: FlowStep): number => b.h - a.h;
  const flowText = (f: FlowStep): string => (f.title ? f.title + " " : f.a > 0 ? "Deposit " : "Withdrawal ") + signed(f.a) + ", " + dateOf(f.h);
  const groupFlows = (list: FlowStep[], kind: "cash" | "port"): MarkerGroup[] =>
    Array.from(new Set(list.map((f) => f.i)))
      .sort((a, b) => a - b)
      .map((i) => {
        const items = list.filter((f) => f.i === i).sort(byOldest);
        return { i, kind, net: items.reduce((acc, f) => acc + f.a, 0), text: items.map(flowText).join("; "), items };
      });
  const cashGroups = groupFlows(flowSteps, "cash");
  const portGroups = groupFlows(pFlows, "port");
  const flowGroups = [...cashGroups, ...portGroups].sort((a, b) => a.i - b.i);
  const flowNow = (idx: number | null): string | undefined => {
    const gs = idx === null ? [] : flowGroups.filter((x) => x.i === idx);
    return gs.length ? gs.map((g) => g.text).join("; ") : undefined;
  };
  const allFlowsSorted = [...flowSteps, ...pFlows].sort(byOldest);
  const flowSummary = allFlowsSorted.length === 0 ? "No deposits or withdrawals in this range." : "Flows: " + allFlowsSorted.map(flowText).join("; ") + ".";
  const totSer = ser.map((v, i) => v + cashSer[i]);
  const hMin = Math.min(...totSer);
  const hMax = Math.max(...totSer);
  const hRange = hMax - hMin;
  const CASH_HI = 66; // top of the cash area (highest cash value)
  const CASH_LO = 88; // lowest cash value
  const Y_TOP = 8;
  const Y_LOW = 56;
  const hx = (i: number): number => (i / cfg.n) * 100;
  const mSer: number[] = (() => {
    const out: number[] = [];
    let seed = 0; for (const ch of metric + range) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i <= cfg.n; i++) {
      if (metric === "Performance") out.push(ser[0] ? (ser[i] / ser[0] - 1) * 100 : 0);
      else if (metric === "Risk") out.push(18 + Math.sin(i / 3) * 1.2 + (rnd() - 0.5) * 1.5);
      else out.push(CASH_APY + Math.sin(i / 4) * 0.35 + (rnd() - 0.5) * 0.3);
    }
    if (metric === "APY") { const d = CASH_APY - out[cfg.n]; for (let i = 0; i <= cfg.n; i++) out[i] += d * (i / (cfg.n || 1)); }
    return out;
  })();
  const mMin = Math.min(...mSer), mMax = Math.max(...mSer), mSpan = mMax - mMin || 1;
  const mY = (v: number): number => 8 + (1 - (v - mMin) / mSpan) * 84;
  const hy = (v: number): number => Y_TOP + (1 - (v - hMin) / hRange) * (Y_LOW - Y_TOP);
  const tLine = totSer.map((v, i) => (i === 0 ? "M" : "L") + hx(i).toFixed(2) + " " + hy(v).toFixed(2)).join(" ");
  const cMin = Math.min(...cashSer);
  const cMax = Math.max(...cashSer);
  const cRange = Math.max(cMax - cMin, 0.0001);
  const bandY = (v: number): number => CASH_HI + (1 - (v - cMin) / cRange) * (CASH_LO - CASH_HI);
  const bandPts = cashSer.map((v, i) => hx(i).toFixed(2) + " " + bandY(v).toFixed(2));
  const bandLine = "M" + bandPts.join(" L");
  const bandArea = bandLine + " L100 100 L0 100 Z";
  const hArea = tLine + " L" + bandPts.slice().reverse().join(" L") + " Z";
  const cashLine = cashSer.map((v, i) => (i === 0 ? "M" : "L") + hx(i).toFixed(2) + " " + (8 + (1 - (v - cMin) / cRange) * 78).toFixed(2)).join(" ");
  const cashArea = cashLine + " L100 100 L0 100 Z";
  const cashY = (v: number): number => 8 + (1 - (v - cMin) / cRange) * 78;
  const hIdx = heroScrub === null ? cfg.n : heroScrub;
  const hChange = pRetCum[hIdx] + intCum[hIdx];
  // Percentages use one basis: time-weighted return. Each step's growth excludes the flows booked at that step;
  // internal Cash → Portfolio transfers are flows for each pill but cancel at total level.
  const twrCum = (vals: number[], flowsAt: FlowAt): number[] => {
    const out: number[] = [0];
    let g = 1;
    for (let i = 1; i < vals.length; i++) {
      if (vals[i - 1] > 0) g *= (vals[i] - flowsAt(i)) / vals[i - 1];
      out.push((g - 1) * 100);
    }
    return out;
  };
  const pTwr = twrCum(ser, (i) => sumUpTo(pFlows, i) - sumUpTo(pFlows, i - 1));
  const totTwr = twrCum(totSer, (i) => sumUpTo(flowSteps, i, (f) => !f.internal) - sumUpTo(flowSteps, i - 1, (f) => !f.internal) + sumUpTo(pFlows, i, (f) => !f.internal) - sumUpTo(pFlows, i - 1, (f) => !f.internal));
  const hChangePct = totTwr[hIdx];

  const tipId = (g: MarkerGroup, chart: string): string => chart + "-" + g.kind + "-" + g.i;
  const flowMarkers = (groups: MarkerGroup[], yOf: (i: number) => number, chart: string) =>
    groups.map((g) => {
      const id = tipId(g, chart);
      const open = tip === id;
      const col = g.kind === "cash" ? C.cashLine : C.blueLine;
      const x = hx(g.i);
      const y = yOf(g.i);
      const below = y < 30;
      const internal = g.items.length > 0 && g.items.every((f) => f.internal);
      return (
        <span key={id} style={{ position: "absolute", left: x + "%", top: y + "%", width: 0, height: 0, zIndex: open ? 6 : 3 }}>
          <span
            role="button"
            tabIndex={0}
            aria-label={g.text}
            aria-expanded={open}
            className="mkz-marker"
            onClick={(e) => {
              e.stopPropagation();
              if (markerDragged.current) {
                markerDragged.current = false;
                return;
              }
              setTip(id);
            }}
            onPointerDown={(e) => {
              markerDown.current = { x: e.clientX, y: e.clientY };
              markerDragged.current = false;
            }}

            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setTip(id);
              } else if (e.key === "Escape") setTip(null);
            }}
            onFocus={(e) => {
              const el = e.currentTarget as unknown as { matches?: (s: string) => boolean };
              let keyboard = true;
              try {
                if (el.matches) keyboard = el.matches(":focus-visible");
              } catch {
                keyboard = true;
              }
              if (keyboard) setTip(id);
            }}
            onBlur={() => setTip(null)}
            style={{ position: "absolute", left: -22, top: -22, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", borderRadius: 999 }}
          >
            {internal ? (
              <span style={{ width: 11, height: 11, background: C.white, border: "2px solid " + col, boxSizing: "border-box", display: "block", transform: "rotate(45deg)" }} />
            ) : (
              <span style={{ width: 10, height: 10, borderRadius: 999, background: g.net > 0 ? col : C.white, border: "2px solid " + col, boxSizing: "border-box", display: "block" }} />
            )}
          </span>
          {open ? (
            <span
              role="tooltip"
              className="mkz-tip"
              style={{ position: "absolute", left: 0, top: below ? 16 : -16, pointerEvents: "none" }}
            >
              <TipShift
                x={x}
                style={{
                  transform: "translate(" + (x > 70 ? "-100%" : x < 30 ? "0%" : "-50%") + ", " + (below ? "0%" : "-100%") + ")",
                  background: C.ink,
                  color: C.white,
                  fontFamily: F.mono,
                  fontSize: 12,
                  lineHeight: 1.4,
                  padding: "6px 8px",
                  borderRadius: 8,
                  whiteSpace: "nowrap",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
                }}
              >
                {g.items.map((f) => (
                  <span key={f.h} style={{ display: "block" }}>{flowText(f)}</span>
                ))}
              </TipShift>
            </span>
          ) : null}
        </span>
      );
    });
  const onHeroMove = (e: PointerEvent) => {
    const r = (e.currentTarget as unknown as { getBoundingClientRect: () => { left: number; width: number } }).getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHeroScrub(Math.round(f * cfg.n));
  };
  const onHeroKey = (e: KeyboardEvent) => {
    const cur = heroScrub === null ? cfg.n : heroScrub;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHeroScrub(Math.max(0, cur - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHeroScrub(Math.min(cfg.n, cur + 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHeroScrub(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHeroScrub(cfg.n);
    } else if (e.key === "Escape") {
      setHeroScrub(null);
    }
  };

  const hotSlice = sliceList.find((s) => sliceIsHot(s));
  const toggle = (k: string) => setPin(pin === k ? null : k);

  const R = 52;
  const CIRC = 2 * Math.PI * R;
  let acc = 0;
  const arcs = sliceList.map((s) => {
    const len = (s.v / 100) * CIRC;
    const a = { ...s, len, off: acc };
    acc += len;
    return a;
  });


  const rows = HOLDINGS.map((h) => ({ ...h, value: (PORTFOLIO_TOTAL * h.actual) / 100 })).sort((a, b) => b.value - a.value);
  const isOut = (h: { actual: number; target: number }): boolean => Math.abs(h.actual - h.target) >= BAND - 1e-9;
  const anyOut = HOLDINGS.some(isOut);
  // Balance, full rebalance: every holding goes back to its target.
  // Default: out-of-band holdings are traded back to target. Proceeds of out-of-band sells buy underweight holdings,
  // pro rata to their underweight; if out-of-band holdings are underweight, they are funded by selling overweight holdings pro rata.
  const balTradeMap: Record<string, number> = {};
  if (fullBal) {
    rows.forEach((h) => {
      if (Math.abs(h.target - h.actual) >= 0.05) balTradeMap[h.id] = (PORTFOLIO_TOTAL * (h.target - h.actual)) / 100;
    });
  } else {
    const toUsd = (pp: number): number => (PORTFOLIO_TOTAL * pp) / 100;
    const outOver = rows.filter((h) => isOut(h) && h.actual > h.target);
    const outUnder = rows.filter((h) => isOut(h) && h.actual < h.target);
    outOver.forEach((h) => { balTradeMap[h.id] = -toUsd(h.actual - h.target); });
    outUnder.forEach((h) => { balTradeMap[h.id] = toUsd(h.target - h.actual); });
    const proceeds = outOver.reduce((a, h) => a + (h.actual - h.target), 0);
    const need = outUnder.reduce((a, h) => a + (h.target - h.actual), 0);
    if (proceeds > 0) {
      const under = rows.filter((h) => h.actual < h.target && !isOut(h));
      const gap = under.reduce((a, h) => a + (h.target - h.actual), 0);
      const spend = Math.min(proceeds, gap);
      if (gap > 0) under.forEach((h) => { balTradeMap[h.id] = toUsd(((h.target - h.actual) * spend) / gap); });
    }
    if (need > proceeds) {
      const over = rows.filter((h) => h.actual > h.target && !isOut(h));
      const excess = over.reduce((a, h) => a + (h.actual - h.target), 0);
      const raise = Math.min(need - proceeds, excess);
      if (excess > 0) over.forEach((h) => { balTradeMap[h.id] = -toUsd(((h.actual - h.target) * raise) / excess); });
    }
  }
  // Round trades to cents; put the rounding difference on the largest buy (or largest sell) so total buys equal total sells.
  const cents = (x: number): number => Math.round(x * 100) / 100;
  if (!fullBal) Object.keys(balTradeMap).forEach((id) => { balTradeMap[id] = cents(balTradeMap[id]); });
  if (!fullBal) {
    const ids = Object.keys(balTradeMap).filter((id) => Math.abs(balTradeMap[id]) >= 0.005);
    const diff = cents(ids.reduce((acc, id) => acc + balTradeMap[id], 0));
    if (diff !== 0 && ids.length > 0) {
      const buys = ids.filter((id) => balTradeMap[id] > 0);
      const pool = buys.length > 0 ? buys : ids;
      const pick = pool.reduce((best, id) => (Math.abs(balTradeMap[id]) > Math.abs(balTradeMap[best]) ? id : best), pool[0]);
      balTradeMap[pick] = cents(balTradeMap[pick] - diff);
    }
  }
  const balTrades = rows
    .filter((h) => balTradeMap[h.id] !== undefined && Math.abs(balTradeMap[h.id]) >= 0.005)
    .map((h) => {
      const trade = balTradeMap[h.id];
      const afterVal = (PORTFOLIO_TOTAL * h.actual) / 100 + trade;
      return { ...h, trade, after: (afterVal / PORTFOLIO_TOTAL) * 100 };
    });
  const balSells = -balTrades.filter((t) => t.trade < 0).reduce((a, t) => a + t.trade, 0);
  const balBuys = balTrades.filter((t) => t.trade > 0).reduce((a, t) => a + t.trade, 0);
  const balAfter = rows.map((h) => {
    const t = balTrades.find((x) => x.id === h.id);
    return { ...h, after: t ? t.after : h.actual };
  });
  const balAfterOut = balAfter.filter((h) => Math.abs(h.after - h.target) >= BAND - 1e-9);

  // ---------- cash
  const accrued = (CASH_BALANCE * CASH_APY * DAYS_ELAPSED) / 100 / 365;
  const paidTotal = PAYOUTS.reduce((a, p) => a + p.amt, 0);
  const maxPayout = Math.max(...PAYOUTS.map((p) => p.amt));
  const scenarioRate = scenario === "Low" ? 2.5 : scenario === "High" ? 6.0 : 4.1;
  const months = horizon === "1M" ? 1 : horizon === "6M" ? 6 : horizon === "1Y" ? 12 : 60;
  const projEnd = projAmt * Math.pow(1 + scenarioRate / 100 / 12, months);
  const projYield = projEnd - projAmt;
  const projSteps = Math.max(months, 1);
  const projPts = Array.from({ length: projSteps + 1 }, (_, m) => projAmt * Math.pow(1 + scenarioRate / 100 / 12, m));
  const projLo = projPts[0];
  const projHi = projPts[projPts.length - 1];
  const projSpan = Math.max(projHi - projLo, 0.0001);
  const projY = (v: number): number => 8 + (1 - (v - projLo) / projSpan) * 80;
  const projLine = projPts.map((v, i) => (i === 0 ? "M" : "L") + ((i / projSteps) * 100).toFixed(2) + " " + projY(v).toFixed(2)).join(" ");
  const projArea = projLine + " L100 100 L0 100 Z";

  // Tall frame: remember the host page scroll so opening/closing a dialog never moves it.
  const captureHostScroll = () => {
    try {
      const w = window.frameElement ? window.parent : null;
      hostScrollRef.current = w ? { w, x: w.scrollX, y: w.scrollY } : null;
    } catch {
      hostScrollRef.current = null;
    }
  };
  const restoreHostScroll = () => {
    const hs = hostScrollRef.current;
    if (!hs || !tallFrame) return;
    try {
      if (hs.w.scrollX !== hs.x || hs.w.scrollY !== hs.y) hs.w.scrollTo({ left: hs.x, top: hs.y, behavior: "instant" as ScrollBehavior });
    } catch {
      /* cross-origin host: nothing to restore */
    }
  };
  const openModal = (m: "Deposit" | "Withdraw" | "Balance") => {
    captureHostScroll();
    openerRef.current = (typeof document !== "undefined" ? document.activeElement : null) as HTMLElement | null;
    setAmountText("");
    setSent(false);
    setFullBal(false);
    setTarget(tab);
    setModal(m);
  };
  const closeModal = () => {
    setModal(null);
    const o = openerRef.current;
    if (o && typeof o.focus === "function") o.focus({ preventScroll: true });
    restoreHostScroll();
    window.setTimeout(() => restoreHostScroll(), 60);
  };
  const available = modal === "Deposit" ? WALLET_BALANCE : target === "Cash" ? CASH_BALANCE : PORTFOLIO_TOTAL;
  const amtClean = amountText.replace(/,/g, "").trim();
  const amtNum = amtClean === "" ? NaN : Number(amtClean);
  const amtBad = amtClean !== "" && (!isFinite(amtNum) || amtNum <= NET_FEE);
  const amtOver = amtClean !== "" && isFinite(amtNum) && amtNum > available + 0.000001;
  const amtOk = amtClean !== "" && !amtBad && !amtOver;
  const amtError = amtBad ? "Enter an amount above " + usd(NET_FEE) + "." : amtOver ? "That is more than your available " + usd(available) + "." : "";
  const resultText = !amtOk
    ? ""
    : modal === "Deposit"
      ? "You\u2019ll get " + usd(amtNum - NET_FEE) + (target === "Cash" ? " in Cash" : " in Portfolio, split across your target weights")
      : "You\u2019ll get " + usd(amtNum - NET_FEE) + " in your wallet";
  const onModalKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeModal();
      return;
    }
    if (e.key !== "Tab" || !modalRef.current) return;
    const nodes = Array.from(modalRef.current.querySelectorAll("button:not([disabled]), input")) as HTMLElement[];
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const act = document.activeElement;
    if (e.shiftKey && (act === first || act === modalRef.current)) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!e.shiftKey && act === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  };
  const activityRows = ACTIVITY.filter((t) => filter === "All" || t.kinds.indexOf(filter) >= 0);

  return (
    <div ref={rootRef} className={"mkz-root mkz-outer" + (hostDark ? " mkz-dark" : "") + (tallFrame ? " mkz-tall" : "")} style={{ position: "relative", background: C.linen, padding: "20px 12px", fontFamily: F.body, color: C.ink }}>
      <style>{
        "@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');" +
        ".mkz-root{max-width:100%;overflow-x:clip;" +
        "--mkz-outer:#e6e1d6;--mkz-shell:#f3f0e9;--mkz-card:#ffffff;--mkz-paper:#f3f0e9;--mkz-linen:#e6e1d6;--mkz-stone:#cfcac0;--mkz-ink:#141414;--mkz-grey:#625e56;--mkz-off:#857f73;--mkz-pos:#2f6b4f;--mkz-neg:#9b3b2a;" +
        "--mkz-field:#ffffff;--mkz-tile:#f3f0e9;--mkz-track:#e6e1d6;--mkz-blueval:#2b4c8c;--mkz-cashline:#8a6100;--mkz-soft:#e6e1d6;--mkz-sticky:#f3f0e9;--mkz-drawer:#f3f0e9;--mkz-note:#f1e8d3;--mkz-onblue:#ffffff;--mkz-blueline:#2b4c8c;--mkz-bluedeep:#16305f;--mkz-ochretext:#8a6100;--mkz-pborder:#2b4c8c;--mkz-outline:#857f73}" +
        ".mkz-root.mkz-dark{" +
        "--mkz-outer:#141414;--mkz-shell:#141414;--mkz-card:#060606;--mkz-paper:#141414;--mkz-linen:#262626;--mkz-stone:#3a3a3a;--mkz-ink:#f5f3ee;--mkz-grey:#9a958c;--mkz-off:#8a857b;--mkz-pos:#6fbf8f;--mkz-neg:#e08a78;" +
        "--mkz-field:#141414;--mkz-tile:#141414;--mkz-track:#1a1a1a;--mkz-blueval:#9db4dc;--mkz-cashline:#e8c766;--mkz-soft:#2a2a2a;--mkz-sticky:#141414;--mkz-drawer:#141414;--mkz-note:#1d1a12;--mkz-onblue:#ffffff;--mkz-blueline:#9db4dc;--mkz-bluedeep:#5f7fb8;--mkz-ochretext:#e8c766;--mkz-pborder:#9db4dc;--mkz-outline:#6e6e6e}" +
        ".mkz-vc{background:var(--mkz-card);border:1px solid var(--mkz-stone);border-radius:20px;padding:24px 20px;color:var(--mkz-ink)}" +
        "@media (min-width:721px){.mkz-vc{padding:28px 28px}}" +
        ".mkz-vc-num{font-family:'Bodoni Moda','Bodoni 72',Didot,Georgia,serif;font-size:52px;font-weight:500;line-height:1.05;margin:8px 0 6px;white-space:nowrap}" +
        "@media (max-width:380px){.mkz-vc-num{font-size:44px !important}.mkz-viewtile{padding:12px 12px !important}}" +
        ".mkz-vchart{height:240px}" +
        "@media (min-width:721px){.mkz-vchart{height:300px}}" +
        ".mkz-pv{background:var(--mkz-track);padding:5px;border-radius:999px}" +
        ".mkz-seg44 .mkz-segbtn{min-height:44px}" +
        ".mkz-pv .mkz-segbtn{min-height:44px;font-size:13px;letter-spacing:0.04em}" +
        ".mkz-pv .mkz-pvon:focus-visible{outline:2px solid #9db4dc;outline-offset:1px}" +
        ".mkz-tile{background:var(--mkz-tile);border-radius:14px;padding:12px 14px;min-width:0}" +
        ".mkz-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}" +
        ".mkz-root *,.mkz-root *::before,.mkz-root *::after{box-sizing:border-box}" +
        ".mkz-root :focus-visible{outline:2px solid #2b4c8c;outline-offset:2px}" +
        ".mkz-onblue :focus-visible,.mkz-onblue:focus-visible{outline-color:#ffffff}" +
        ".mkz-links{display:flex;gap:22px;align-items:center}.mkz-menu{display:none}" +
        ".mkz-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px;align-items:start}" +
        ".mkz-seg{display:flex;gap:4px;padding:3px;border-radius:999px;flex-wrap:wrap;min-width:0}" +
        ".mkz-segbtn{flex:1 1 auto;min-width:0;min-height:40px;border:none;cursor:pointer;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:500;white-space:nowrap}" +
        ".mkz-segbtn{position:relative}" +
        ".mkz-segbtn::after{content:'';position:absolute;left:-2px;right:-2px;top:-2px;bottom:-2px}" +
        ".mkz-fit{flex-wrap:nowrap}" +
        ".mkz-fit .mkz-segbtn{flex:1 1 0;padding:6px 8px;min-width:44px}" +
        ".mkz-tap{min-height:44px;min-width:44px;align-items:center;justify-content:center}" +
        ".mkz-btn{min-height:44px}" +
        ".mkz-sticky{display:none}" +
        ".mkz-modalwrap{position:fixed;left:0;top:0;right:0;bottom:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,20,20,0.5)}" +
        ".mkz-modalwrap.mkz-modalwrap-tall{position:absolute;bottom:auto;align-items:flex-start;background:rgba(20,20,20,0.35)}" +
        ".mkz-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
        ".mkz-modal.mkz-modal-bal,.mkz-modal.mkz-modal-dw{display:flex;flex-direction:column;overflow:hidden}" +
        ".mkz-slice:focus{outline:none}.mkz-slice:focus-visible{stroke-width:26;filter:drop-shadow(0 0 2px var(--mkz-blueline))}" +
        ".mkz-modal{overscroll-behavior:contain;position:relative;width:100%;max-width:440px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-y:auto;-webkit-overflow-scrolling:touch;outline:none}" +
        "@media (max-width:720px){" +
        ".mkz-links,.mkz-wallet{display:none}" +
        ".mkz-menu{display:inline-flex}" +
        ".mkz-outer{padding:6px 6px 96px !important}" +
        ".mkz-stack{gap:6px !important}" +
        ".mkz-heroactions{margin-top:12px !important}" +
        ".mkz-nav{padding:10px 12px !important}" +
        ".mkz-body{padding:8px 12px 12px !important;gap:8px !important}" +
        ".mkz-hero{padding:14px 16px !important}" +
        ".mkz-seg{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
        ".mkz-seg.mkz-wrap{flex-wrap:wrap;overflow-x:visible}" +
        ".mkz-seg.mkz-wrap .mkz-segbtn{flex:1 1 auto}" +
        ".mkz-fit{overflow-x:visible}" +
        ".mkz-segbtn{flex:0 0 auto}" +
        ".mkz-fit .mkz-segbtn{flex:1 1 0;min-width:44px}" +
        ".mkz-segwrap{min-width:0 !important;max-width:100%}" +
        ".mkz-modalwrap{align-items:flex-end;padding:0}" +
        ".mkz-modal{max-width:none !important;border-radius:22px 22px 0 0 !important;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}" +
        ".mkz-sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--mkz-sticky);border-top:1px solid var(--mkz-stone);box-shadow:0 -6px 18px rgba(20,20,20,0.08)}" +
        ".mkz-sticky>button{flex:1 1 0}" +
        "}" +
        "@media (max-width:380px){.mkz-pill{display:none}}" +
        ".mkz-drawer{position:absolute;right:12px;top:calc(100% + 6px);width:min(280px,calc(100% - 24px));background:var(--mkz-drawer);border:1px solid var(--mkz-stone);border-radius:14px;padding:6px 8px 8px;z-index:60;box-shadow:0 12px 30px rgba(20,20,20,0.14)}" +
        ".mkz-backdrop{position:absolute;left:0;top:0;right:0;bottom:0;z-index:50;background:rgba(20,20,20,0.18)}" +
        "@media (max-width:440px){.mkz-metric button{font-size:11.5px!important;letter-spacing:0!important;padding-left:2px!important;padding-right:2px!important}}" +
        ".mkz-navitem{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;padding:0 10px;border:none;background:transparent;text-align:left;font-size:15px;cursor:pointer;border-radius:10px}"
      }</style>

      <div className="mkz-stack" style={{ maxWidth: 1040, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {/* ---------------- app shell ---------------- */}
        <div style={{ position: "relative", overflow: "hidden", background: C.paper, border: "1px solid " + C.stone, borderRadius: 20 }}>

          <div className="mkz-body" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            {notes ? (
              <Note n="1">
                Nav is unchanged and "Portfolio" stays highlighted. The hub is the "Account" view of /user/$wallet. Today the Portfolio item opens /live, and Activity and Settings sit under it.
              </Note>
            ) : null}

            {notes ? (
              <Note n="2">
                Deposit and Withdraw are the primary actions of the hub. They would extend today's /live/deposit and /live/withdraw flows with a Cash or Portfolio chooser (proposal).
              </Note>
            ) : null}

            {/* hub header */}
            <div className="mkz-hero mkz-vc">
              <div style={labelStyle}>Account, total balance</div>
              <div className="mkz-vc-num">{usd(totSer[hIdx])}</div>
              <div style={{ fontFamily: F.mono, fontSize: 13, whiteSpace: "nowrap" }}>
                <div style={{ color: tone(hChange), minHeight: 20 }}>{signed(hChange)} return ({pct(hChangePct)})</div>
                <div style={{ color: C.grey, minHeight: 20, display: "flex", gap: 12 }}>
                  <span>{signed(extNetCum[hIdx])} net deposits</span>
                  {heroScrub !== null ? <span>{labelFor(range, heroScrub)}</span> : null}
                </div>
              </div>
              <div ref={actRef} className="mkz-actions mkz-heroactions" style={{ display: "flex", gap: 10, marginTop: 16, maxWidth: 360 }}>
                <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
              </div>
              <div className="mkz-metric" style={{ marginTop: 18 }}>
                <Seg pv fit label="Chart metric" options={["Performance", "Value", "Risk", "APY"]} value={metric} onChange={(v) => { setMetric(v); setHeroScrub(null); }} />
              </div>
              {metric !== "Value" ? (
                <div className="mkz-vchart" role="img" tabIndex={0} aria-label={heroScrub === null ? metric + " chart for " + range + ". Use the left and right arrow keys to inspect values." : labelFor(range, heroScrub) + " · " + mSer[heroScrub].toFixed(2) + "%"} onPointerMove={onHeroMove} onPointerDown={onHeroMove} onPointerLeave={() => setHeroScrub(null)} onKeyDown={onHeroKey} onBlur={() => setHeroScrub(null)} style={{ position: "relative", marginTop: 22, touchAction: "pan-y", cursor: "crosshair", borderRadius: 6 }}>
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block" }}>
                    <path d={mSer.map((v, i) => (i ? "L" : "M") + hx(i).toFixed(2) + " " + mY(v).toFixed(2)).join(" ") + " L 100 100 L 0 100 Z"} fill={C.blueLine} opacity={0.1} />
                    <path d={mSer.map((v, i) => (i ? "L" : "M") + hx(i).toFixed(2) + " " + mY(v).toFixed(2)).join(" ")} fill="none" stroke={C.blueLine} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                    {heroScrub !== null ? <line x1={hx(heroScrub)} x2={hx(heroScrub)} y1="0" y2="100" stroke={C.grey} strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
                  </svg>
                  <span style={{ position: "absolute", left: 0, top: 0, fontFamily: F.mono, fontSize: 11, color: C.grey }}>{mMax.toFixed(2)}%</span>
                  <span style={{ position: "absolute", left: 0, bottom: 0, fontFamily: F.mono, fontSize: 11, color: C.grey }}>{mMin.toFixed(2)}%</span>
                  {heroScrub !== null ? <span style={{ position: "absolute", left: hx(heroScrub) + "%", top: mY(mSer[heroScrub]) + "%", width: 12, height: 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.blueLine, border: "2px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} /> : null}
                  {heroScrub !== null ? <span style={{ position: "absolute", left: Math.min(84, Math.max(16, hx(heroScrub))) + "%", top: -6, transform: "translate(-50%,-100%)", background: C.ink, color: C.paper, fontFamily: F.mono, fontSize: 12, padding: "4px 8px", borderRadius: 2, whiteSpace: "nowrap", pointerEvents: "none" }}>{labelFor(range, heroScrub) + " · " + mSer[heroScrub].toFixed(2) + "%"}</span> : null}
                  <span className="mkz-sr" aria-live="polite">{heroScrub !== null ? labelFor(range, heroScrub) + " · " + mSer[heroScrub].toFixed(2) + "%" : ""}</span>
                </div>
              ) : (
              <div
                className="mkz-vchart"
                role="img"
                tabIndex={0}
                aria-label={
                  heroScrub === null
                    ? "Total balance chart for " + range + ", from " + usd(totSer[0]) + " to " + usd(totSer[cfg.n]) + ". Cash band not to scale. " + flowSummary + " Use the left and right arrow keys to inspect values."
                    : labelFor(range, heroScrub) + ": total " + usd(totSer[heroScrub]) + ", portfolio " + usd(ser[heroScrub]) + ", cash " + usd(cashSer[heroScrub]) + (flowNow(heroScrub) ? ". " + flowNow(heroScrub) : "")
                }
                onPointerMove={onHeroMove}
                onPointerDown={onHeroMove}
                onPointerLeave={() => setHeroScrub(null)}
                onKeyDown={onHeroKey}
                onBlur={() => setHeroScrub(null)}
                style={{ position: "relative", marginTop: 22, touchAction: "pan-y", cursor: "crosshair", borderRadius: 6 }}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                  <defs>
                    <linearGradient id="mkzcashH" gradientUnits="userSpaceOnUse" x1="0" y1={CASH_HI} x2="0" y2="100">
                      <stop offset="0%" stopColor={C.ochre} stopOpacity="0.18" />
                      <stop offset="100%" stopColor={C.ochre} stopOpacity="0.03" />
                    </linearGradient>
                    <linearGradient id="mkzfillH" gradientUnits="userSpaceOnUse" x1="0" y1={Y_TOP} x2="0" y2="100">
                      <stop offset="0%" stopColor={C.blueLine} stopOpacity="0.32" />
                      <stop offset="55%" stopColor={C.blueLine} stopOpacity="0.08" />
                      <stop offset="100%" stopColor={C.blueLine} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={bandArea} fill="url(#mkzcashH)" />
                  <path d={hArea} fill="url(#mkzfillH)" />
                  <path d={tLine} fill="none" stroke={C.blueLine} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  {heroScrub !== null ? <line x1={hx(heroScrub)} x2={hx(heroScrub)} y1="0" y2="100" stroke={C.grey} strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
                </svg>
                <span style={{ position: "absolute", left: hx(hIdx) + "%", top: hy(totSer[hIdx]) + "%", width: heroScrub !== null ? 14 : 12, height: heroScrub !== null ? 14 : 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                {flowMarkers(cashGroups, (i) => bandY(cashSer[i]), "hero")}
                {flowMarkers(portGroups, (i) => hy(totSer[i]), "hero")}
              </div>
              )}
              <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 8, lineHeight: 1.4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ minHeight: 17, color: flowNow(heroScrub) ? C.cashLine : C.grey }}>{flowNow(heroScrub) ? flowNow(heroScrub) : "Time-weighted return, excl. deposits and withdrawals"}</span>
                  <button type="button" aria-expanded={aboutOpen} aria-controls="mkz-about-numbers" onClick={() => setAboutOpen(!aboutOpen)} style={{ border: "none", background: "transparent", padding: "0 2px", minHeight: 44, fontFamily: F.mono, fontSize: 12, color: C.blueLine, textDecoration: "underline", cursor: "pointer" }}>
                    About these numbers
                  </button>
                </div>
                {aboutOpen ? (
                  <div id="mkz-about-numbers" style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 2 }}>
                    <div>Cash band scaled for visibility, not to scale.</div>
                    <div>Dots mark flows: filled = money in, hollow = money out. Tap a dot for details.</div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 999, background: C.blueLine, display: "inline-block" }} />Blue dots: Portfolio flows</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 999, background: C.cashLine, display: "inline-block" }} />Ochre dots: Cash flows</span>
                    </div>
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 11, height: 11, background: C.white, border: "2px solid " + C.cashLine, boxSizing: "border-box", display: "inline-block", transform: "rotate(45deg)" }} />Diamond: internal transfer (Cash → Portfolio)</span>
                    </div>
                    <div>% is a time-weighted return, excl. deposits and withdrawals, so it won't equal $ ÷ opening balance.</div>
                  </div>
                ) : null}
              </div>
              <div style={{ marginTop: 14 }}>
                <Seg pv fit label="Period" options={["1D", "1W", "1M", "1Y", "Max"]} value={range} onChange={(v) => { setRange(v as Range); setHeroScrub(null); }} />
              </div>
              <div className="mkz-tiles" role="tablist" aria-label="Portfolio or Cash view">
                {(["Portfolio", "Cash"] as Tab[]).map((t) => {
                  const on = tab === t;
                  const isCash = t === "Cash";
                  const v = isCash ? cashSer[hIdx] : ser[hIdx];
                  const base = isCash ? cashSer[0] : ser[0];
                  const chgPct = isCash ? ((v - base) / base) * 100 : pTwr[hIdx];
                  const accent = isCash ? C.ochre : C.blueLine;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      id={"mkz-viewtab-" + t}
                      aria-selected={on}
                      aria-controls="mkz-view-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => setTab(t)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
                          e.preventDefault();
                          const next: Tab = e.key === "Home" ? "Portfolio" : e.key === "End" ? "Cash" : t === "Portfolio" ? "Cash" : "Portfolio";
                          setTab(next);
                          const el = typeof document !== "undefined" ? document.getElementById("mkz-viewtab-" + next) : null;
                          if (el) el.focus();
                        }
                      }}
                      className="mkz-tile mkz-viewtile"
                      style={{ textAlign: "left", cursor: "pointer", minHeight: 44, border: "1px solid " + (on ? accent : "transparent"), boxShadow: on ? "inset 0 0 0 1px " + accent : "none", color: C.ink, fontFamily: F.body }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: accent, flex: "0 0 auto" }} />
                        <span style={labelStyle}>{t}</span>
                      </div>
                      <div style={{ fontFamily: F.mono, fontSize: 15, color: isCash ? C.cashLine : C.blueVal, marginTop: 4 }}>{usd(v)}</div>
                      <div style={{ fontFamily: F.mono, fontSize: 12, letterSpacing: "-0.03em", whiteSpace: "nowrap", color: isCash ? C.grey : tone(v - base), marginTop: 3 }}>{isCash ? signed(intCum[hIdx]) + " interest" : pct(chgPct, 2)}</div>
                    </button>
                  );
                })}
              </div>
            </div>


            <div id="mkz-view-panel" role="tabpanel" aria-labelledby={"mkz-viewtab-" + tab} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {tab === "Portfolio" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {notes ? (
                  <Note n="3">
                    The Portfolio and Cash pills above are the view switch. The panel directly under the card swaps with it. Portfolio shows Exposure as a donut, with Weights: target vs actual directly beneath it. Group the donut by asset, asset class, region or sector; hover or tap a slice to see its share.
                  </Note>
                ) : null}
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {/* exposure */}
                  <Card>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={labelStyle}>Exposure</span>

                    </div>
                    <div style={{ marginTop: 10 }}>
                      <Seg tall wrap label="Group exposure by" options={["Asset", "Asset class", "Region", "Sector"]} value={dim} onChange={(v) => { setDim(v as Dim); setHover(null); setPin(null); setOtherOpen(false); }} />
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "center", margin: "16px 0 8px" }}>
                          <svg viewBox="0 0 140 140" width="100%" role="group" aria-label="Exposure donut chart" style={{ maxWidth: 190, height: "auto", display: "block" }}>
                            <g transform="rotate(-90 70 70)">
                              <circle cx="70" cy="70" r={R} fill="none" stroke={C.linen} strokeWidth="18" />
                              {arcs.map((s) => (
                                <circle
                                  key={s.k}
                                  cx="70"
                                  cy="70"
                                  r={R}
                                  fill="none"
                                  stroke={s.color}
                                  strokeWidth={sliceIsHot(s) ? 22 : 18}
                                  strokeOpacity={hot !== null && !sliceIsHot(s) ? 0.35 : 1}
                                  strokeDasharray={Math.max(0, s.len - 1.5) + " " + CIRC}
                                  strokeDashoffset={-s.off}
                                  className="mkz-slice"
                                  role="button"
                                  tabIndex={0}
                                  aria-label={s.k + ", " + s.v.toFixed(1) + "%"}
                                  onPointerEnter={() => setHover(s.k)}
                                  onPointerLeave={() => setHover(null)}
                                  onFocus={() => setHover(s.k)}
                                  onBlur={() => setHover(null)}
                                  onKeyDown={keyAct(() => onSliceClick(s.k))}
                                  onClick={() => onSliceClick(s.k)}
                                  style={{ cursor: "pointer" }}
                                />
                              ))}
                            </g>
                            {hotSlice ? (
                              (() => {
                                const ls = wrapLabel(hotSlice.k.toUpperCase(), 12);
                                const two = ls.length > 1;
                                return (
                                  <g>
                                    <text x="70" y={two ? 60 : 68} textAnchor="middle" style={{ fontFamily: F.head, fontSize: 24, fill: C.ink }}>{hotSlice.v.toFixed(1)}%</text>
                                    {ls.map((l, li) => (
                                      <text key={li} x="70" y={(two ? 75 : 85) + li * 12} textAnchor="middle" style={{ fontFamily: F.mono, fontSize: 11, fill: C.grey }}>{l}</text>
                                    ))}
                                  </g>
                                );
                              })()
                            ) : (
                              <g>
                                <text x="70" y="62" textAnchor="middle" style={{ fontFamily: F.mono, fontSize: 12, fill: C.grey }}>TOTAL</text>
                                <text x="70" y="80" textAnchor="middle" style={{ fontFamily: F.head, fontSize: 13.5, fill: C.ink }}>{usd(PORTFOLIO_TOTAL)}</text>
                              </g>
                            )}
                          </svg>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14, paddingTop: 14, borderTop: "1px solid " + C.linen }}>
                          <span style={{ display: "inline-flex", alignItems: "baseline", gap: 8 }}>
                            <span style={{ ...labelStyle, fontSize: 10.5 }}>Weights: target vs actual</span>
                            {dim !== "Asset" ? <span style={{ fontFamily: F.mono, fontSize: 11, color: C.grey }}>By asset</span> : null}
                          </span>
                          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.grey }}>Band ±{BAND.toFixed(1)} pp</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
                          {HOLDINGS.map((h) => {
                            const drift = h.actual - h.target;
                            const out = Math.abs(drift) >= BAND;
                            const gk = dim === "Asset" ? h.name : dim === "Asset class" ? h.cls : dim === "Region" ? h.region : h.sector;
                            const gs = sliceList.find((s) => s.k === gk || s.members.indexOf(gk) >= 0);
                            const rowHot = gs !== undefined && sliceIsHot(gs);
                            return (
                              <div
                                key={h.id}
                                onPointerEnter={() => setHover(gs ? gs.k : gk)}
                                onPointerLeave={() => setHover(null)}
                                onClick={() => toggle(gs ? gs.k : gk)}
                                style={{ borderRadius: 8, background: rowHot ? C.paper : "transparent", opacity: hot !== null && !rowHot ? 0.55 : 1 }}
                              >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
                                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 500 }}>
                                    {dim === "Asset" ? <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 3, background: gs ? gs.color : C.stone, flex: "0 0 auto" }} /> : null}
                                    {h.name}
                                  </span>
                                  <span style={{ fontFamily: F.mono, fontSize: 12 }}>
                                    {h.actual.toFixed(1)}% <span style={{ color: C.grey }}>/ {h.target.toFixed(1)}%</span>{" "}
                                    <span style={{ color: out ? C.ochreText : C.grey, fontWeight: out ? 600 : 400 }}>{(drift >= 0 ? "+" : "\u2212") + Math.abs(drift).toFixed(1)}</span>
                                    {out ? <span className="mkz-sr"> outside band</span> : null}
                                  </span>
                                </div>
                                <div style={{ position: "relative", height: 8, background: C.linen, borderRadius: 999 }}>
                                  <div style={{ width: Math.min(100, h.actual * 3.2) + "%", height: "100%", background: out ? C.ochre : C.blue, borderRadius: 999 }} />
                                  <div style={{ position: "absolute", top: -3, left: Math.min(100, h.target * 3.2) + "%", width: 2, height: 14, background: C.ink, borderRadius: 1 }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ display: "flex", gap: 14, marginTop: 14, fontFamily: F.mono, fontSize: 10.5, color: C.grey, flexWrap: "wrap" }}>
                          <span>Bar: actual</span>
                          <span>Tick: target</span>
                          <span style={{ color: C.ochreText }}>Ochre: outside band</span>
                        </div>
                        <div style={{ fontSize: 12.5, color: C.grey, marginTop: 10, lineHeight: 1.45 }}>
                          Traders swap against your pools and bring the portfolio back to its targets.
                        </div>
                        <div style={{ display: "flex", marginTop: 14 }}>
                          <button
                            type="button"
                            onClick={() => openModal("Balance")}
                            disabled={!anyOut}
                            aria-describedby={!anyOut ? "mkz-bal-reason" : undefined}
                            style={{ flex: 1, minHeight: 44, padding: "10px 18px", borderRadius: 12, border: "1px solid " + C.stone, background: "transparent", color: C.ink, fontFamily: F.body, fontSize: 14, fontWeight: 600, cursor: anyOut ? "pointer" : "not-allowed", opacity: anyOut ? 1 : 0.45 }}
                          >
                            Balance
                          </button>
                        </div>
                        {!anyOut ? <div id="mkz-bal-reason" style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, textAlign: "center", marginTop: 6 }}>All holdings within ±{BAND.toFixed(1)} pp.</div> : null}
                      </div>
                  </Card>
                </div>
                {tallFrame ? (
                  <div className="mkz-actions" style={{ display: "flex", gap: 10, maxWidth: 360 }}>
                    <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                    <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
                  </div>
                ) : null}


              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="mkz-grid">
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="mkz-vc">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={labelStyle}>Cash account</span>
                      <Pill kind="ochre">{CASH_APY.toFixed(2)}% APY, example</Pill>
                    </div>
                    <div className="mkz-vc-num">{usd(cashSer[hIdx])}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 13, whiteSpace: "nowrap" }}>
                      <div style={{ color: C.cashLine, minHeight: 20 }}>{signed(intCum[hIdx])} interest, {RANGE_PHRASE[range]}</div>
                      <div style={{ color: C.grey, minHeight: 20, display: "flex", gap: 12 }}>
                        <span>{signed(netCum[hIdx])} cash net deposits</span>
                        {heroScrub !== null ? <span>{labelFor(range, heroScrub)}</span> : null}
                      </div>
                    </div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 4 }}>Stablecoin cash, withdraw anytime</div>
                    <div
                      className="mkz-vchart"
                      role="img"
                      tabIndex={0}
                      aria-label={"Cash balance chart for " + range + ", from " + usd(cashSer[0]) + " to " + usd(cashSer[cfg.n]) + ". " + flowSummary + " Use the left and right arrow keys to inspect values."}
                      onPointerMove={onHeroMove}
                      onPointerDown={onHeroMove}
                      onPointerLeave={() => setHeroScrub(null)}
                      onKeyDown={onHeroKey}
                      onBlur={() => setHeroScrub(null)}
                      style={{ position: "relative", marginTop: 22, touchAction: "pan-y", cursor: "crosshair", borderRadius: 6 }}
                    >
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                        <defs>
                          <linearGradient id="mkzfillC" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={C.ochre} stopOpacity="0.32" />
                            <stop offset="100%" stopColor={C.ochre} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={cashArea} fill="url(#mkzfillC)" />
                        <path d={cashLine} fill="none" stroke={C.ochre} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                        {heroScrub !== null ? <line x1={hx(heroScrub)} x2={hx(heroScrub)} y1="0" y2="100" stroke={C.grey} strokeWidth="1" vectorEffect="non-scaling-stroke" /> : null}
                      </svg>
                      <span style={{ position: "absolute", left: hx(hIdx) + "%", top: cashY(cashSer[hIdx]) + "%", width: heroScrub !== null ? 14 : 12, height: heroScrub !== null ? 14 : 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                      {flowMarkers(cashGroups, (i) => cashY(cashSer[i]), "cash")}
                    </div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, marginTop: 8, lineHeight: 1.4, minHeight: 17, color: flowNow(heroScrub) ? C.cashLine : C.grey }}>{flowNow(heroScrub) ? flowNow(heroScrub) : "Dots mark flows: filled = money in, hollow = money out. Tap a dot for details."}</div>
                    <div style={{ marginTop: 14 }}>
                      <Seg pv fit label="Period" options={["1D", "1W", "1M", "1Y", "Max"]} value={range} onChange={(v) => { setRange(v as Range); setHeroScrub(null); }} />
                    </div>
                  </div>
                  <Card style={{ background: C.linen, border: "none" }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 4 }}>Where the yield comes from</div>
                    <div style={{ fontSize: 12.5, color: C.grey, lineHeight: 1.5 }}>
                      Your cash sits in a stablecoin pool. Traders pay a swap fee on every trade, and your share is shown as APY. The rate is variable and not guaranteed. Stablecoins carry risk.
                    </div>
                  </Card>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="mkz-vc">
                    <div style={labelStyle}>Projected yield</div>
                    <div className="mkz-vc-num" style={{ color: C.cashLine }}>{signed(projYield)}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 13, color: C.grey }}>Yield after {horizon} at {scenarioRate.toFixed(2)}%</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
                      <span style={{ fontFamily: F.mono, fontSize: 13, color: C.grey }}>Balance</span>
                      <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 500 }}>{usd(projAmt)}</span>
                    </div>
                    <input type="range" aria-label="Balance for the projection" min={1000} max={100000} step={10} value={projAmt} onChange={(e: ChangeEvent<HTMLInputElement>) => setProjAmt(Number(e.target.value))} style={{ width: "100%", accentColor: C.ochre, margin: "10px 0 12px" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <Seg pv fit label="Scenario" options={["Low", "Base", "High"]} value={scenario} onChange={setScenario} />
                    </div>
                    <div
                      className="mkz-vchart"
                      role="img"
                      aria-label={"Projected balance over " + horizon + ", from " + usd(projAmt) + " to " + usd(projEnd) + ", example"}
                      style={{ position: "relative", marginTop: 22 }}
                    >
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
                        <defs>
                          <linearGradient id="mkzfillP" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={C.ochre} stopOpacity="0.32" />
                            <stop offset="100%" stopColor={C.ochre} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={projArea} fill="url(#mkzfillP)" />
                        <path d={projLine} fill="none" stroke={C.ochre} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                      </svg>
                      <span style={{ position: "absolute", left: "100%", top: projY(projEnd) + "%", width: 12, height: 12, transform: "translate(-50%,-50%)", borderRadius: 999, background: C.ochre, border: "3px solid " + C.white, boxSizing: "border-box", pointerEvents: "none" }} />
                    </div>
                    <div style={{ marginTop: 18 }}>
                      <Seg pv fit label="Horizon" options={["1M", "6M", "1Y", "5Y"]} value={horizon} onChange={setHorizon} />
                    </div>
                    <div className="mkz-tiles">
                      <div className="mkz-tile">
                        <div style={labelStyle}>Balance</div>
                        <div style={{ fontFamily: F.mono, fontSize: 15, marginTop: 4 }}>{usd(projAmt)}</div>
                      </div>
                      <div className="mkz-tile">
                        <div style={labelStyle}>End balance</div>
                        <div style={{ fontFamily: F.mono, fontSize: 15, marginTop: 4 }}>{usd(projEnd)}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: C.grey, marginTop: 12, lineHeight: 1.4 }}>Illustration with invented rates, compounded monthly. Not a forecast or a promise.</div>
                  </div>
                  <div style={{ background: C.blue, color: C.onBlue, borderRadius: 16, padding: 18 }}>
                    <div style={{ fontFamily: F.head, fontSize: 24, fontWeight: 500, lineHeight: 1.15 }}>Put your stables to work</div>
                    <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.82)", marginTop: 6, lineHeight: 1.45 }}>Earn extra yield on your stablecoins by providing them as liquidity.</div>
                    <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.82)", marginTop: 10, lineHeight: 1.45 }}>By default we place your stables in the pool with the highest current APY.</div>
                    <div style={{ marginTop: 8 }}><Pill kind="ochre">USDC–USDT · 7.80% APY, example</Pill></div>
                    <a
                      href="https://markowitz.finance/pools"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 46, marginTop: 14, borderRadius: 12, background: C.ochre, color: C.onOchre, fontFamily: F.body, fontSize: 14.5, fontWeight: 600, textDecoration: "none" }}
                    >
                      Provide liquidity →
                    </a>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 10, lineHeight: 1.5 }}>Yields vary; providing liquidity carries risk.</div>
                  </div>
                  <Card>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>Auto-invest my yield</div>
                        <div style={{ fontSize: 12.5, color: C.grey, marginTop: 3, lineHeight: 1.4 }}>Each monthly payout moves into your portfolio at its target weights.</div>
                      </div>
                      <Switch on={autoInvest} onChange={setAutoInvest} label="Auto-invest my yield" />
                    </div>
                    {autoInvest ? (
                      <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: C.ochreText }}>Next: about {usd(accrued * (DAYS_IN_MONTH / DAYS_ELAPSED))} on Jan 1</div>
                    ) : null}
                  </Card>
                  <Card>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span style={labelStyle}>Payout history</span>
                      <span style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Total {usd(paidTotal)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 64, margin: "12px 0 6px" }}>
                      {[...PAYOUTS].reverse().map((p) => (
                        <div key={p.m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, justifyContent: "flex-end", height: "100%" }}>
                          <div style={{ width: "100%", height: (p.amt / maxPayout) * 48, background: C.blue, borderRadius: 4 }} />
                          <span style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{p.m.slice(0, 3)}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid " + C.linen }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>Dec 2026</div>
                        <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Accruing, {CASH_APY.toFixed(2)}%</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.grey }}>{signed(accrued)}</div>
                        <Pill kind="linen">Pending</Pill>
                      </div>
                    </div>
                    {PAYOUTS.map((p) => (
                      <div key={p.m} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid " + C.linen }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{p.m}</div>
                          <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>Paid {p.paid}, {p.rate.toFixed(2)}%</div>
                        </div>
                        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.cashLine }}>{signed(p.amt)}</div>
                      </div>
                    ))}
                  </Card>
                </div>
              </div>
              {tallFrame ? (
                  <div className="mkz-actions" style={{ display: "flex", gap: 10, maxWidth: 360 }}>
                    <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
                    <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
                  </div>
                ) : null}
              </div>
            )}
            </div>

            {/* activity */}
            {notes ? (
              <Note n="4">
                One shared Activity list for portfolio and cash. "View all" would open the existing /activity page.
              </Note>
            ) : null}
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                <span style={labelStyle}>Activity</span>
                <div className="mkz-segwrap" style={{ minWidth: 220, maxWidth: "100%" }}>
                  <Seg tall fit label="Activity filter" options={["All", "Portfolio", "Cash"]} value={filter} onChange={(v) => setFilter(v as Filter)} />
                </div>
              </div>
              {activityRows.length === 0 ? (
                <div style={{ padding: "18px 0", borderTop: "1px solid " + C.linen, textAlign: "center", fontSize: 13.5, color: C.grey }}>{filter === "All" ? "No activity yet." : "No " + filter.toLowerCase() + " activity yet."}</div>
              ) : null}
              {activityRows.map((t) => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: "1px solid " + C.linen }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: t.kinds.length > 1 ? C.linen : t.kinds[0] === "Cash" ? "rgba(212,162,26,0.2)" : "rgba(43,76,140,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 12, fontWeight: 600, color: t.kinds.length > 1 ? C.grey : t.kinds[0] === "Cash" ? C.ochreText : C.blueLine, flex: "0 0 auto" }}>
                    {t.kinds.length > 1 ? "C\u2192P" : t.kinds[0] === "Cash" ? "C" : "P"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{t.title}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{t.tag}, {t.sub}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: F.mono, fontSize: 13.5, color: t.amount === null || t.transfer ? C.grey : t.interest ? C.cashLine : t.flow ? C.ink : tone(t.amount) }}>{t.amount === null ? "No cash flow" : t.transfer ? "\u2212" + usd(t.amount) + " moved to Portfolio" : signed(t.amount)}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{dateOf(t.h)}</div>
                  </div>
                </div>
              ))}
              <button type="button" style={{ display: "flex", alignItems: "center", width: "100%", minHeight: 44, border: "none", borderTop: "1px solid var(--mkz-outline)", background: "transparent", padding: 0, fontFamily: F.mono, fontSize: 12, color: C.blueLine, cursor: "pointer", textAlign: "left" }}>View all activity</button>
            </Card>

            <div style={{ textAlign: "center", fontFamily: F.mono, fontSize: 12, color: C.grey, lineHeight: 1.6, paddingTop: 4 }}>
              Example data only. No real balances, rates or APY.
              <br />
              This is not financial advice.
            </div>
          </div>

          {/* sticky mobile bar and modal are rendered below the shell */}
        </div>
      </div>

      {!modal && !inlineVisible && !tallFrame ? (
        <div className="mkz-sticky">
          <Btn label="Deposit" primary onClick={() => openModal("Deposit")} />
          <Btn label="Withdraw" onClick={() => openModal("Withdraw")} />
        </div>
      ) : null}

      {modal ? (
        <div className={"mkz-modalwrap" + (tallFrame ? " mkz-modalwrap-tall" : "")} onClick={closeModal} style={{ ...(tallFrame ? { top: modalTop } : {}), visibility: modalReady ? "visible" : "hidden" }}>
          <div ref={modalRef} className={"mkz-modal" + (modal === "Balance" ? " mkz-modal-bal" : " mkz-modal-dw")} role="dialog" aria-modal="true" aria-labelledby="mkz-modal-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} onKeyDown={onModalKey} style={{ background: C.paper, borderRadius: 22, padding: 20, ...(tallFrame && modalMaxH ? { maxHeight: modalMaxH } : {}) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span id="mkz-modal-title" style={{ fontFamily: F.head, fontSize: 24, fontWeight: 500 }}>{modal}</span>
              <button type="button" onClick={closeModal} aria-label={"Close " + modal.toLowerCase() + " dialog"} style={{ minWidth: 44, minHeight: 44, border: "none", background: "transparent", fontFamily: F.mono, fontSize: 12, color: C.grey, cursor: "pointer" }}>Close</button>
            </div>
            {modal === "Balance" ? (
              <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: "1 1 auto" }}>
                <div className="mkz-balscroll" style={{ overflowY: "auto", minHeight: 0, flex: "1 1 auto", overscrollBehavior: "contain" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                    <Pill kind="outline">Example data</Pill>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, opacity: sent ? 0.6 : 1 }}>
                      <Switch on={fullBal} disabled={sent} onChange={(v) => { if (!sent) setFullBal(v); }} label="Full rebalance to target" />
                      <span aria-hidden="true" onClick={() => { if (!sent) setFullBal(!fullBal); }} style={{ fontFamily: F.mono, fontSize: 12, color: C.ink, cursor: sent ? "default" : "pointer" }}>Full rebalance to target</span>
                    </span>
                  </div>
                  <div style={{ ...labelStyle, margin: "6px 0 2px", display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span>Trades to target</span>
                    <span>actual / target</span>
                  </div>
                  {balTrades.map((h) => (
                    <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0", borderTop: "1px solid " + C.linen, minHeight: 40 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{h.name}</div>
                        <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey }}>{h.actual.toFixed(1)}% / {h.target.toFixed(1)}%</div>
                      </div>
                      <div style={{ textAlign: "right", fontFamily: F.mono, fontSize: 13 }}>
                        <div>{h.trade > 0 ? "Buy" : "Sell"} {usd(Math.abs(h.trade))}</div>
                        <div style={{ fontSize: 12, color: C.grey }}>After {h.after.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mkz-balfoot" style={{ flex: "0 0 auto", borderTop: "1px solid " + C.stone, paddingTop: 10, marginTop: 4 }}>
                  {sent ? null : (
                  <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3px 12px", fontFamily: F.mono, fontSize: 12 }}>
                    <span style={{ color: C.grey }}>Total sells</span>
                    <span style={{ textAlign: "right" }}>{usd(balSells)}</span>
                    <span style={{ color: C.grey }}>Total buys</span>
                    <span style={{ textAlign: "right" }}>{usd(balBuys)}</span>
                    <span style={{ color: C.grey }}>Est. network fee</span>
                    <span style={{ textAlign: "right" }}>~{usd(NET_FEE)}, example</span>
                    <span style={{ color: C.grey }}>Max slippage</span>
                    <span style={{ textAlign: "right" }}>{MAX_SLIPPAGE.toFixed(2)}%, example</span>
                  </div>
                  <div style={{ fontSize: 12, color: C.grey, marginTop: 6, lineHeight: 1.4 }}>
                    {!fullBal && balSells > 0 && balBuys > 0 ? "Proceeds buy underweight assets. " : ""}
                    {balAfterOut.length === 0 ? "After: all within ±" + BAND.toFixed(1) + " pp. " : "After: " + balAfterOut.length + " outside ±" + BAND.toFixed(1) + " pp. "}
                    Estimates, example data; prices move before trades execute.
                  </div>
                  </>
                  )}
                  {sent ? <div ref={balStatusRef} role="status" tabIndex={-1} style={{ fontFamily: F.mono, fontSize: 12, color: C.ochreText, outline: "none" }}>Prototype only. No trades were made.</div> : null}
                  <div className="mkz-modalactions" style={{ display: "flex", gap: 10, marginTop: 10 }}>
                    <Btn label="Cancel" onClick={closeModal} />
                    {sent ? <Btn label="Done" primary onClick={closeModal} /> : <Btn label="Confirm balance" primary disabled={balTrades.length === 0} onClick={() => setSent(true)} />}
                  </div>
                </div>
              </div>
            ) : (
            <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: "1 1 auto" }}>
            <div style={{ overflowY: "auto", minHeight: 0, flex: "1 1 auto", overscrollBehavior: "contain" }}>
            <div style={{ ...labelStyle, margin: "12px 0 6px" }}>{modal === "Deposit" ? "Deposit to" : "Withdraw from"}</div>
            <Seg fit label={modal === "Deposit" ? "Deposit to" : "Withdraw from"} options={["Portfolio", "Cash"]} value={target} onChange={setTarget} />
            <div style={{ fontSize: 12.5, color: C.grey, margin: "10px 0 0", lineHeight: 1.45 }}>
              {target === "Cash"
                ? "Cash earns the example stablecoin rate and can be withdrawn anytime."
                : modal === "Deposit"
                  ? "Your deposit is split across your target weights."
                  : "Assets are sold back to stablecoin in line with your weights (illustrative)."}
            </div>
            <div style={{ ...labelStyle, margin: "16px 0 6px", display: "flex", justifyContent: "space-between", gap: 8 }}>
              <label htmlFor="mkz-amt">Amount (USD stablecoin)</label>
              <span>{modal === "Deposit" ? "Wallet balance" : "Available"} {usd(available)}</span>
            </div>
            <input
              id="mkz-amt"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amountText}
              aria-invalid={amtError !== ""}
              aria-describedby={amtError !== "" ? "mkz-amt-err" : undefined}
              onChange={(e: ChangeEvent<HTMLInputElement>) => { setAmountText(e.target.value); setSent(false); }}
              style={{ width: "100%", padding: "12px 14px", minHeight: 48, borderRadius: 12, border: "1px solid " + (amtError !== "" ? C.neg : C.stone), background: C.white, fontFamily: F.mono, fontSize: 20, color: C.ink }}
            />
            {amtError !== "" ? <div id="mkz-amt-err" role="alert" style={{ fontFamily: F.mono, fontSize: 12, color: C.neg, marginTop: 6 }}>{amtError}</div> : null}
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              {["100", "500", "1000"].map((v) => (
                <button type="button" key={v} onClick={() => setAmountText(v)} style={{ minHeight: 44, minWidth: 56, border: "1px solid " + C.stone, background: "transparent", borderRadius: 999, padding: "6px 14px", fontFamily: F.mono, fontSize: 12, cursor: "pointer", color: C.ink }}>
                  {"$" + (v === "1000" ? "1,000" : v)}
                </button>
              ))}
              {modal === "Withdraw" ? (
                <button type="button" onClick={() => setAmountText(available.toFixed(2))} style={{ minHeight: 44, minWidth: 56, border: "1px solid " + C.stone, background: "transparent", borderRadius: 999, padding: "6px 14px", fontFamily: F.mono, fontSize: 12, cursor: "pointer", color: C.ink }}>
                  All
                </button>
              ) : null}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: C.grey, marginTop: 12 }}>Network fee ~{usd(NET_FEE)}, example</div>
            {resultText !== "" ? <div style={{ fontFamily: F.mono, fontSize: 13, color: C.ink, marginTop: 4 }}>{resultText}</div> : null}
            <div style={{ fontSize: 12.5, color: C.grey, margin: "12px 0 0", lineHeight: 1.45 }}>
              {modal === "Deposit"
                ? "From your connected wallet, on Solana." + (target === "Cash" ? " Interest starts accruing the same day." : "")
                : "To your connected wallet, on Solana." + (target === "Cash" ? " Accrued interest for the month stays and is paid on the 1st." : "")}
            </div>
            {sent ? <div style={{ fontFamily: F.mono, fontSize: 12, color: C.ochreText, marginTop: 12 }}>Prototype only. Nothing was sent.</div> : null}
            </div>
            <div className="mkz-modalactions" style={{ flex: "0 0 auto", display: "flex", gap: 10, marginTop: 12, paddingTop: 12, borderTop: "1px solid " + C.stone }}>
              <Btn label="Cancel" onClick={closeModal} />
              <Btn label={"Confirm " + modal.toLowerCase()} primary disabled={!amtOk} onClick={() => setSent(true)} />
            </div>
            </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

return App;
})();

type Tab = "account" | "leaderboard" | "assets";
// Shared top nav (same look as the views' own uppercase nav rows). PORTFOLIO opens the Account hub.
const NAV_ITEMS: { label: string; tab?: Tab }[] = [
  { label: "PORTFOLIO", tab: "account" }, { label: "LEADERBOARD", tab: "leaderboard" }, { label: "ASSETS", tab: "assets" },
  { label: "DELEGATES" }, { label: "RESEARCH" }, { label: "ABOUT" }, { label: "PRO" },
];
const TABS = NAV_ITEMS.filter((n) => n.tab).map((n) => n.tab as Tab);
const NAV_CSS =
  "html{scroll-padding-top:60px}" +
  ".mk-nav,.lb-nav{display:none !important}" +
  ".dv-bar{position:sticky;top:0;z-index:45;background:#f3f0e9;padding:0 12px}.dv-wrap{position:relative;max-width:1040px;margin:0 auto}" +
  ".dv-wrap.dv-fade::after{content:'';position:absolute;top:0;right:0;bottom:1px;width:36px;pointer-events:none;background:linear-gradient(to right,rgba(243,240,233,0),#f3f0e9)}" +
  ".dv-dark .dv-wrap.dv-fade::after{background:linear-gradient(to right,rgba(20,20,20,0),#141414)}" +
  ".dv-tabs,.dv-more{display:flex;align-items:center;gap:18px;flex-shrink:0}" +
  ".dv-dark .dv-bar{background:#141414}" +
  ".dv-nav{display:flex;align-items:center;gap:18px;overflow-x:auto;font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:11.5px;letter-spacing:.1em;font-weight:500;padding:4px 0 2px;border-bottom:1px solid #d5cfc3;scrollbar-width:none}" +
  ".dv-nav::-webkit-scrollbar{display:none}.dv-dark .dv-nav{border-color:#383838}" +
  ".dv-nav button,.dv-nav span{white-space:nowrap;flex-shrink:0;color:#59544b;font:inherit;letter-spacing:inherit;background:none;border:none;border-bottom:2px solid transparent;padding:0 0 4px;margin:0}" +
  ".dv-nav button{cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:4px 0 2px;box-sizing:border-box}.dv-nav span{cursor:default;display:inline-flex;align-items:center;min-height:44px;padding:4px 0 2px;box-sizing:border-box}" +
  ".dv-dark .dv-nav button,.dv-dark .dv-nav span{color:#aca69b}" +
  ".dv-nav button[aria-selected=true]{color:#141414;border-bottom-color:#2b4c8c}" +
  ".dv-dark .dv-nav button[aria-selected=true]{color:#f4f1ea;border-bottom-color:#8fb0f0}" +
  ".dv-nav button:focus-visible{outline:2px solid #2b4c8c;outline-offset:2px}.dv-dark .dv-nav button:focus-visible{outline-color:#7fa3e8}";
export default function DevPreview() {
  const theme = useGrokTheme();
  const [tab, setTab] = useState<Tab>("account");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const first = useRef(true);
  const rowRef = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    const el = rowRef.current; if (!el) return;
    const f = () => setFade(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    f(); el.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", f);
    return () => { el.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, []);
  useEffect(() => {
    tabRefs.current[tab]?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
  }, [tab]);
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setTab(TABS[n]);
    tabRefs.current[TABS[n]]?.focus();
  };
  return (
    <div className={theme.kind === "dark" ? "dv-dark" : ""}>
      <style>{NAV_CSS}</style>
      <div className="dv-bar">
        <div className={"dv-wrap" + (fade ? " dv-fade" : "")}><div className="dv-nav" ref={rowRef}>
        <div className="dv-tabs" role="tablist" aria-label="Main">
          {NAV_ITEMS.filter((n) => n.tab).map((n) => (
            <button key={n.label} ref={(el: HTMLButtonElement | null) => { tabRefs.current[n.tab as string] = el; }} type="button" role="tab" id={"dv-tab-" + n.tab} tabIndex={tab === n.tab ? 0 : -1} onKeyDown={onTabKey} aria-selected={tab === n.tab} aria-controls="dv-panel" onClick={() => setTab(n.tab as Tab)}>{n.label}</button>
          ))}
        </div>
        <div className="dv-more" role="group" aria-label="More">
          {NAV_ITEMS.filter((n) => !n.tab).map((n) => <span key={n.label} aria-disabled="true">{n.label}</span>)}
        </div>
        </div></div>
      </div>
      <div id="dv-panel" role="tabpanel" aria-labelledby={"dv-tab-" + tab}>
        {tab === "account" && <AccountView />}
        {tab === "leaderboard" && <LeaderboardView />}
        {tab === "assets" && <AssetsView />}
      </div>
    </div>
  );
}
