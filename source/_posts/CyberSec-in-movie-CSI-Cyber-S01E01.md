---
title: "能力越強責任越大 - CSI Cyber S01E01：嬰兒監視器入侵與數位鑑識"
date: 2024-05-01 22:33:56
updated: 2026-08-01 14:45:00
co_author: "Eric"
tags: 
    - security
    - 資訊安全
    - 看電影學資安
    - drama
    - CSI Cyber
    - 數位鑑識
    - IoT 資安
    - 社交工程
description: "看電影學資安：從美劇 CSI Cyber S01E01 嬰兒監視器（BabyCam）入侵案，學數位證據保存、法拉第袋隔離訊號、RAT 遠端木馬、SS7 定位與社群隱私防護。"
categories:
    - 看電影學資安
series: 看電影學資安
noticeOutdate: false
cover: /images/CyberSec-in-movie-CSI-Cyber-S01E01/2.webp
og_image: /images/og/csi-cyber-s01e01.jpg
---

[撰文 Walter/ Eric]

哈囉大家好～ 我是瓦特，一忙就富奸了好久，拖到自己都不好意思了XD

希望對影集或電影有興趣的朋友歡迎到[ISDA的粉絲團](https://www.facebook.com/ISDA.tw/)按讚留言唷～

讓我們知道你也喜歡這系列文，我們會更努力的寫出更優質的文章

也感謝共同作者Eric大大幫忙，希望大家會喜歡>”<

![作者出門為文章蒐集題材的趣味示意照](/images/CyberSec-in-movie-CSI-Cyber-S01E01/1.webp)

作者外出取材(?

## 關於影集與登場角色

接著與大家分享的影集是非常有名的CSI，但是主題不是一般的犯罪對象，而是與這個Blog最為接近的主題Cyber Crime(網路犯罪)，內容也與生活都息息相關，是學習資安的好選擇唷～

![CSI Cyber 網路犯罪小組六位主要角色合影](/images/CyberSec-in-movie-CSI-Cyber-S01E01/2.webp)

左至右為 前黑帽駭客(Black-Hat Hacker)後來招募為FBI探員的Brody Nelson、號稱最強的[白帽駭客(White-Hat Hacker)](https://blog.trendmicro.com.tw/?p=1857)Daniel Krumitz、愛玩3C玩具的Diebenkorn “D.B.” Russell、心理專家兼網路犯罪專家Avery Ryan、身手矯健的打手Elijah Mundo、一樣為前黑帽後來招募為探員的Raven Ramirez

此集從嬰兒於父母睡夢中被小偷偷走開始，父母從監看嬰兒的設備中聽到有怪聲，趕往嬰兒房的時候已經看不到任何身影了，故事就從此開始，那麼這集有什麼我們值得關注的重點呢？

![劇中嬰兒房命案現場，探員進行採證的劇照](/images/CyberSec-in-movie-CSI-Cyber-S01E01/3.webp)

## 數位證據的保留非常重要

前來採證的菜鳥探員把WebCam電源都拔除以當證物，可是他不知道有些證據是有可能仍存在記憶體當中，因此拔除了電源可能會導致那些數位證據都消失，因此發生事件最佳的方法就是盡可能的保持原狀，如害怕駭客再進行攻擊可以先行拔除網路，並且能進行備份就進行備份，但是如果處理勒索軟體的話就又是另外一回事了

![FBI 探員收集嬰兒監視器等電子設備當證物](/images/CyberSec-in-movie-CSI-Cyber-S01E01/4.webp)
![探員將數位證據裝入法拉第袋隔絕訊號](/images/CyberSec-in-movie-CSI-Cyber-S01E01/5.webp)

FBI收集數位證據的電子設備時還會特意用[法拉第袋](http://www.tritech.tw/forensic_science_supplies/digital_forensics.html)以保護數位證據，防止所有的訊號傳出或傳入，以防設備再次被駭客入侵清除記錄等，每一份的數位證據都非常的重要，因此都需要以最謹慎的方式處理!

![劇照：嬰兒監視器的記憶卡已被歹徒拔走](/images/CyberSec-in-movie-CSI-Cyber-S01E01/6.webp)

WebCam大部分皆有錄影功能，因此廠商都會設計有外接的儲存裝置，如SDCard，但是歹徒非常有經驗的也把記憶卡拔走了，以免被錄影錄到蛛絲馬跡，也算是反鑑識的一種方法，不過為什麼不整台直接拔走呢 (翻白眼)

![前黑帽駭客 Brody Nelson 首次出任務的劇照](/images/CyberSec-in-movie-CSI-Cyber-S01E01/7.webp)

## 最了解駭客的就是駭客

這次任務是Brody Nelson第一次出任務，他原本是位黑帽駭客，被FBI抓到後改為FBI效命，個人認為光以技術而言讓黑帽駭客抓黑帽駭客是很好的思考模式，因為最了解黑帽的就是黑帽，一些走過那些黑暗道路的人才會懂的事情，外加駭客總是想出一些奇奇怪怪的有趣攻擊手法，所以企業真的是要好好善用這些可能誤入歧途的天才～救救駭客的人生也救救自己的企業XD

![劇中遭駭客入侵的嬰兒監視器 BabyCam 畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/8.webp)

## 能力越強(安全)責任越大

駭客最主要的攻擊目標是網路攝影機(WebCam)，而在此集當中的設備為專注在監看嬰兒用的，因此又稱為BabyCam，因此多了一些麥克風功能，讓小孩子可以聽到父母安撫的聲音較為安心，沒想到反而被駭客利用，利用來監看父母及嬰兒的作息，趁父母鬆懈的時候偷竊嬰兒，所以開發這些網路攝影機的廠商真的是需要多用點心於安全上，以免發生無法挽回的事情，看看之前台灣大廠商某Ａ牌與Ｄ牌都被美國FTC控告，代表注意連網裝置的安全非常的重要，現今智慧家庭裝置也越來越多，也可能將眾多使用者的隱私陷於危險之中，真的是不可不慎

### 那麼消費者怎麼保護自己呢？

1. 慎選廠商 — 如果廠商對於漏洞的問題漫不經心，經常出現問題或者修補速度緩慢，那麼就將它列入黑名單吧
2. 經常更新韌體 — 負責任的廠商對於韌體有問題，不論是穩定性或者有弱點都會進行修補，那麼消費者也要記得經常關心自己的設備是否有新的韌體可以進行更新唷
3. 使用強密碼 — 即使設備再安全，使用弱密碼也會功虧一簣唷
4. 關閉不需要的功能 — 設備的功能越來越多樣，可是不見得每一項功能你都需要，功能開得越多越容易讓攻擊者找到可以攻擊的點，如果不需要讓網際網路可以連線的功能，就關閉它吧!

![劇中駭客檢視原始碼找出安全漏洞的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/9.webp)

原始碼會解釋一切，功力高強的駭客從[原始碼檢測(白箱)](https://ithelp.ithome.com.tw/articles/10000009)就可以找出大部分的漏洞，建議有能力的企業們導入[SSDLC](http://itcproject1.npust.edu.tw/ISMS/Lecture/%E8%B3%87%E5%AE%89%E6%8A%80%E8%A1%93/%E5%AE%89%E5%85%A8%E7%9A%84%E7%B3%BB%E7%B5%B1%E7%99%BC%E5%B1%95%E7%94%9F%E5%91%BD%E9%80%B1%E6%9C%9FSSDLC%E4%BB%8B%E7%B4%B9%28%E7%AA%84%E9%A0%BB%29.pdf)，從一開始分析、設計、撰寫到測試發布等每一步都謹慎小心的對待你的原始碼與系統，也建議企業除了努力提高獲利以外也要將安全視為優先考量，別為了降低成本或急著推出產品就將漏洞視而不見


![劇中角色談論程式漏洞責任歸屬的對話畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/10.webp)
![角色一臉無奈，道出工程師被漏洞折磨的心酸](/images/CyberSec-in-movie-CSI-Cyber-S01E01/11.webp)
拍拍，大部分工程師的痛 T_T

## 小心惡意軟體

FBI使用[軟體檢測](http://blog.twman.org/2014/07/Malware-Analysis.html)設備是否有被植入[惡意軟體](https://zh.wikipedia.org/wiki/%E6%81%B6%E6%84%8F%E8%BD%AF%E4%BB%B6)，畫面上面寫著Diagnosis, Executable Code Parse-Check，分析著有點像C++的程式碼，猜測可能以是靜態分析的方式進行檢測，藉由判定某些特定行為來判定此軟體是否為惡意軟體，例如修改系統特定設定以獲取特殊權限、存取敏感資訊等

分析執行畫面很酷炫，不過看畫面比對的方式有點奇怪，連等號都判定是惡意行為嗎？（笑)，防禦惡意軟體的常見的方法為不下載安裝來歷不明的軟體、不隨意開啟不明寄件者的電子郵件、安裝防毒軟體等，相信大家都很熟悉就不多著墨了

![FBI 以檢測工具分析程式碼找出惡意軟體的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/12.webp)

攻擊者植入了遠端存取工具[RAT(Remote Access Trojan/Remote Administration Tool)](https://en.wikipedia.org/wiki/Remote_administration_software)，RAT主要的功能就是讓使用者(攻擊者)可以遠端存取目標的電腦設備、執行想要的動作，而此攻擊者最想要的就是獲取特定資訊，只要有特定的關鍵字都會在遠端收到資訊，如這次的攻擊者想要的就是小寶寶的名字與小孩子當關鍵字，那麼他就可以持續追蹤小孩子相關的所有訊息

![劇中解說遠端存取木馬 RAT 運作方式的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/13.webp)
![攻擊者設定關鍵字遠端監控受害者訊息的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/14.webp)

## 慎用社群網站

以台灣而言最多人使用的社群網站一定就是Facebook了，吃大餐貼FB、出國玩貼FB，可是你有沒有想過你可能把過多的訊息公布於社群網站了呢？以此集的例子，FBI從社群網站中收集到了竊嬰者的關係者的社群網站帳號，更收集到了車牌號碼。

### 那麼我們生活中使用FB需要注意什麼呢？

1.不要過度暴露自己行蹤 — 因為攻擊者可能利用你出國不在家偷竊，或者於照片中透露你家的地址也容易讓心懷不軌的人有機可趁

2.不要過度暴露自己的個人資料 — 有些人喜歡把所有的資訊列出，攻擊者就容易對你進行[社交工程攻擊](/2024/09/07/Anti-Social-Engineer/)，或者是[從你的資訊猜測你可能使用的密碼](/2024/05/02/CyberSec-in-movie-The-Big-Bang-Theory-S02E09-S09E09/)，最近更有[ETtoday 登機證個資外洩新聞](https://www.ettoday.net/news/20151011/577714.htm)指出自拍登機證可以讓駭客收集你的資訊，不僅能看到旅客的姓名、在航空公司的會員編號都能一目瞭然，還包括班機號碼、出發地、目的地以及預計搭乘的航班，甚至存在航空公司的個資都能進行竄改

![FBI 從社群網站蒐集嫌犯帳號與車牌線索](/images/CyberSec-in-movie-CSI-Cyber-S01E01/15.webp)

當然不用到不使用社群網站這麼極端，但使用上真的是必須謹慎

順帶一提，其中猜測竊嬰者的路線與猜測綁匪主腦使用了不少心理學的技巧

就請各位觀眾自己探索囉～

如果喜歡行為心理學的朋友可以看[謊言終結者](https://zh.wikipedia.org/wiki/%E5%88%AB%E5%AF%B9%E6%88%91%E6%92%92%E8%B0%8E)唷，也是一部相當有趣的影集!

![劇中角色因一次性手機 GPS 位置外洩遭追蹤](/images/CyberSec-in-movie-CSI-Cyber-S01E01/16.webp)

## 各種設備無時無刻在透露你的資訊

其中某角色被暗殺就是因為手機的GPS資訊被暗殺者得知，但依劇情他是使用一次性手機(在美劇中經常出現XD)，照理來說不應該那麼容易被追蹤才是，猜測是被植入惡意程式

除了惡意程式以外還可以利用前陣子非常熱門的話題[SS7漏洞](http://www.aqniu.com/news-views/15581.html)，攻擊者利用此漏洞可以竊聽你的電話、偷看你的簡訊、甚至利用基地台的三角定位得知你最後定位的位置，所以去汽車旅館借廁所，或者去汽車旅館巧遇都記得要把手機放在家裡唷 (咦?)

![歹徒透過遊戲機向 FBI 發出警告訊息的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/17.webp)


歹徒從鄰居小朋友的遊戲機中對FBI發出了警告，卻不知道遊戲機中每一台都有獨特的編號，用以追蹤用戶是不是做壞事(歹徒愛裝屌又不先做好功課出事了吧 UCCU ☜(ﾟ∀ﾟ(ﾟ∀ﾟ☜ )，不過我沒錢買遊戲機來研究，不知道實際上是否遊戲機廠商是否都有此設計(跪求乾爹贊助PS5 Pro T_T)

![FBI 循遊戲機編號追查到歹徒展開圍捕](/images/CyberSec-in-movie-CSI-Cyber-S01E01/18.webp)
![FBI 探員逮捕竊嬰集團歹徒的劇照](/images/CyberSec-in-movie-CSI-Cyber-S01E01/19.webp)


你們這些蘿莉控還乖乖不束手就擒!(誤

## 密碼長度與複雜度很重要，使用習慣更重要

FBI抓到歹徒之後，發現他們追蹤嬰兒運送路線的系統，但系統使用密碼控管權限，並且密碼長度最高20位(或者是只能20位!?)，就算只使用英文數字最少也是62的20次方的可能性，如果使用暴力破解法慢慢Try可能要算到變白骨呀呀呀，而常人所能記住的字串約在[7±2](https://senconcept.wordpress.com/theories/cognitive_psychology/magic_number_seven_plus_or_minus_two/)，因此FBI心理學專家就猜測這些蠢綁匪應該將密碼抄寫在某處，還真的”抄寫”在某個難以修改的地方，歹徒就是這樣被從頭到尾都在犯蠢… 因此我們從蠢綁匪的例子可以知道即使你的密碼讓人難以暴力破解，可是如果使用習慣不良還是很容易被攻擊成功的唷XD

![FBI 發現綁匪把系統密碼抄寫在現場的畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/20.webp)
![探員成功登入系統，當面吐槽綁匪的劇照](/images/CyberSec-in-movie-CSI-Cyber-S01E01/21.webp)


有夠不給綁匪面子的XD

## 結語與感謝

結局如何就不在此爆雷拉，希望喜歡資安的你也喜歡此篇文章，從此篇文章獲得一些知識或樂趣，如有任何意見歡迎到[ISDA的粉絲團](https://www.facebook.com/ISDA.tw/)告訴我們唷～ 感謝你～

繼續富奸去～

![文末趣味結尾圖：作者被拖走繼續趕稿的搞笑畫面](/images/CyberSec-in-movie-CSI-Cyber-S01E01/22.webp)

(被比爾哥拖去打QQ)