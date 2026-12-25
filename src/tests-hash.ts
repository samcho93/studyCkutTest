// 숨은 테스트 입력과 기대 출력의 SHA-256 해시만 담았습니다.
// 기대 출력 평문과 모범 답안은 이 저장소에 없습니다. 채점은 브라우저에서
// 실행 출력에 공간 버전과 동일한 정규화(줄 끝 공백·말미 개행 무시)를
// 적용한 뒤 SHA-256 해시를 대조하는 방식으로 이뤄집니다 (src/api.ts).

export const TEST_HASHES: Record<string, { input: string; hash: string }[]> = {
 "B01": [
  {
   "input": "",
   "hash": "76a6809e06f275a1ac7551045c2d94a5681180f6812c5ca94cf81f7a935f9b9b"
  },
  {
   "input": "",
   "hash": "76a6809e06f275a1ac7551045c2d94a5681180f6812c5ca94cf81f7a935f9b9b"
  },
  {
   "input": "",
   "hash": "76a6809e06f275a1ac7551045c2d94a5681180f6812c5ca94cf81f7a935f9b9b"
  },
  {
   "input": "",
   "hash": "76a6809e06f275a1ac7551045c2d94a5681180f6812c5ca94cf81f7a935f9b9b"
  }
 ],
 "B02": [
  {
   "input": "",
   "hash": "61d03f7771cddef8c0a2e2d571bdac5c45c44a5ca726d618506e1d3546fbeeab"
  },
  {
   "input": "",
   "hash": "61d03f7771cddef8c0a2e2d571bdac5c45c44a5ca726d618506e1d3546fbeeab"
  },
  {
   "input": "",
   "hash": "61d03f7771cddef8c0a2e2d571bdac5c45c44a5ca726d618506e1d3546fbeeab"
  },
  {
   "input": "",
   "hash": "61d03f7771cddef8c0a2e2d571bdac5c45c44a5ca726d618506e1d3546fbeeab"
  }
 ],
 "B03": [
  {
   "input": "",
   "hash": "04a20a62adbbc824d165d71a16ef2fb72dfbf9635064ac01bc39b2a70d401ced"
  },
  {
   "input": "",
   "hash": "04a20a62adbbc824d165d71a16ef2fb72dfbf9635064ac01bc39b2a70d401ced"
  },
  {
   "input": "",
   "hash": "04a20a62adbbc824d165d71a16ef2fb72dfbf9635064ac01bc39b2a70d401ced"
  },
  {
   "input": "",
   "hash": "04a20a62adbbc824d165d71a16ef2fb72dfbf9635064ac01bc39b2a70d401ced"
  }
 ],
 "B04": [
  {
   "input": "",
   "hash": "15c13b3e304cc0f83eb8745ed978c690e76939c1437c3ab09b8e98a6662bb670"
  },
  {
   "input": "",
   "hash": "15c13b3e304cc0f83eb8745ed978c690e76939c1437c3ab09b8e98a6662bb670"
  },
  {
   "input": "",
   "hash": "15c13b3e304cc0f83eb8745ed978c690e76939c1437c3ab09b8e98a6662bb670"
  },
  {
   "input": "",
   "hash": "15c13b3e304cc0f83eb8745ed978c690e76939c1437c3ab09b8e98a6662bb670"
  }
 ],
 "B05": [
  {
   "input": "2",
   "hash": "61fb72b23aae36dc993a24a1c08553e9821c1cfe8ab4cbd7d06a204b57e39713"
  },
  {
   "input": "1",
   "hash": "2efff1261c25d94dd6698ea1047f5c0a7107ca98b0a6c2427ee6614143500215"
  },
  {
   "input": "10",
   "hash": "c42d9987c0affe6d5005b49aeb4ed4ead90364758acfb4f979431fb8fb785d75"
  },
  {
   "input": "0.5",
   "hash": "8761fef59928fa4d920c8dd6e8ade0046c34f791eb6947ea21ef8c6a5736b744"
  }
 ],
 "B06": [
  {
   "input": "3 4",
   "hash": "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451"
  },
  {
   "input": "-5 5",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "1000000 1000000",
   "hash": "dd80d7a873341d491936c851964a9793195f37e646f6809dd546e2946f46d283"
  },
  {
   "input": "0 0",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "B07": [
  {
   "input": "Mina\n17",
   "hash": "fa70ec1bb782098d3c61900ae8ff5b9a1508c2cea538679b855bee64bdc75d30"
  },
  {
   "input": "Jun\n9",
   "hash": "b5f925872f211169390763834e48036c6126aa9996ec47eba224ddf1968cd439"
  },
  {
   "input": "Alexander\n100",
   "hash": "947723506a9309f8a4500b3a92abea4be36282ce030c6c8adf61a0563899cc03"
  },
  {
   "input": "Bo\n1",
   "hash": "4df8f38774699eb645eec819f23d0b492c48072fab86ab439f22e019dac388ff"
  }
 ],
 "B08": [
  {
   "input": "1.5 2.5 5",
   "hash": "a97491cd3cfa6d9c0d32b3a1964131f90ca1a9105d748da9a298cd0f7a987a4f"
  },
  {
   "input": "0 0 0",
   "hash": "561b2814d3c09e62a92442c946307918f7f63f833c84876c08bd4c406767e53b"
  },
  {
   "input": "-1.5 1.5 3",
   "hash": "cf9dcf6da8a82be1335c398a4005def7ee3a53d4698c59dbc6b2b14e72d1263c"
  },
  {
   "input": "10 20 30",
   "hash": "b9e68997954424ad1a808442983b9e854f1fe2d01c3e8c695aefe06197253679"
  }
 ],
 "B09": [
  {
   "input": "10 3",
   "hash": "5b67611a3e7c010fb7a2f28aa0b39312a7f70335f579988370f5360aa2f406d9"
  },
  {
   "input": "7 2",
   "hash": "31b1e4cf6ad29c65ad4a015490b61acbab82413c8536d410df236622a8030269"
  },
  {
   "input": "10000 1",
   "hash": "71041acd2ff40851158460907f1d961a345cf10e706a8c774b7f1c195ab34a0a"
  },
  {
   "input": "5 5",
   "hash": "d192ae2f51779246285afd85ccb07b873e38da9489116a89253fc8456c8e0070"
  }
 ],
 "B10": [
  {
   "input": "1260",
   "hash": "46983787fc1046e2b595445650f5527959d0c14db27517cf4838a5c18fb1d22d"
  },
  {
   "input": "10",
   "hash": "0d02030f73f805aa8330b5fa65b248165a7b97ce8329f8bbdf547a2ae18ace16"
  },
  {
   "input": "500",
   "hash": "cb6f053eb949fd0d848e488125d9f60c6695d0f60416530582a88cd3cfd819a4"
  },
  {
   "input": "99990",
   "hash": "5aff52575a74e45e14c73b3f769086e8e8ad9ff9d51f9831d0c8ddbf5df23e3b"
  }
 ],
 "B11": [
  {
   "input": "3661",
   "hash": "9b4e3fa42a8278e688d94a5da4358b2f67e70c32a5e27253f5e8a8c869db0906"
  },
  {
   "input": "59",
   "hash": "a8eaf6ec09741bc035bc1e17862cc77882c527f2c3900d7bdec89c8a448afdf1"
  },
  {
   "input": "3600",
   "hash": "5276958a372feba8bb78db515126d45c73673bf2e1d0945bb598a2dbdd32c303"
  },
  {
   "input": "100000",
   "hash": "c1a85d931717212d1dc548ffaffac0a50934012293f65c37fdc5c67563c0bf74"
  }
 ],
 "B12": [
  {
   "input": "4",
   "hash": "ec38063c881f0a5edfef6a5233925fe7e555746ebdc0865af3eb13c4e1805f46"
  },
  {
   "input": "-3",
   "hash": "990cb8ebd0afb7150da453a213036a92f2c05e091df0d803e62d257ea7796c27"
  },
  {
   "input": "0",
   "hash": "ec38063c881f0a5edfef6a5233925fe7e555746ebdc0865af3eb13c4e1805f46"
  },
  {
   "input": "999999",
   "hash": "990cb8ebd0afb7150da453a213036a92f2c05e091df0d803e62d257ea7796c27"
  }
 ],
 "B13": [
  {
   "input": "5 9",
   "hash": "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7"
  },
  {
   "input": "7 7",
   "hash": "0967115f2813a3541eaef77de9d9d5773f1c0c04314b0bbfe4ff3b3b1c55b5d5"
  },
  {
   "input": "-1 -2",
   "hash": "1bad6b8cf97131fceab8543e81f7757195fbb1d36b376ee994ad1cf17699c464"
  },
  {
   "input": "1000000 -1000000",
   "hash": "6cce36d9f8a9e151b100234af75cca89d55bcb94c153f51847debdf1f39cae45"
  }
 ],
 "B14": [
  {
   "input": "85",
   "hash": "df7e70e5021544f4834bbee64a9e3789febc4be81470df629cad6ddb03320a5c"
  },
  {
   "input": "90",
   "hash": "559aead08264d5795d3909718cdd05abd49572e84fe55590eef31a88a08fdffd"
  },
  {
   "input": "60",
   "hash": "3f39d5c348e5b79d06e842c114e6cc571583bbf44e4b0ebfda1a01ec05745d43"
  },
  {
   "input": "59",
   "hash": "f67ab10ad4e4c53121b6a5fe4da9c10ddee905b978d3788d2723d7bfacbe28a9"
  }
 ],
 "B15": [
  {
   "input": "2024",
   "hash": "a76f47a688f22080c2f55d37e39fb3956f67da1f798099d7073fc25431235e9a"
  },
  {
   "input": "1900",
   "hash": "92a5dc04bd6f9fb8f29f8066fed8a5c1e81bc59ad48a11283b63736867e4f2a8"
  },
  {
   "input": "2000",
   "hash": "a76f47a688f22080c2f55d37e39fb3956f67da1f798099d7073fc25431235e9a"
  },
  {
   "input": "2023",
   "hash": "92a5dc04bd6f9fb8f29f8066fed8a5c1e81bc59ad48a11283b63736867e4f2a8"
  }
 ],
 "B16": [
  {
   "input": "10",
   "hash": "02d20bbd7e394ad5999a4cebabac9619732c343a4cac99470c03e23ba2bdc2bc"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "100",
   "hash": "3f95b1b8a32c2c0251dfdbc3c8a30aab6d6e680cf0ef03e8af84a65dff0c4a85"
  },
  {
   "input": "100000",
   "hash": "93ca4840c1c776888bd6f4746bbf15ab05f9af45fc80a2e30ddeea641922d7b6"
  }
 ],
 "B17": [
  {
   "input": "3",
   "hash": "d90f6f73a7102f8e437f605a5e55821e42d4f3fc4c40d1e8189d8324c14b19f6"
  },
  {
   "input": "2",
   "hash": "022a924459a04b1c22295dcfc090bbc458610f1cae5e1be76d783cbf6882e8be"
  },
  {
   "input": "9",
   "hash": "307501c1a9df417796cc00e2727f07895b47e5a5c3c405643ad87f7ec4ee9b03"
  },
  {
   "input": "5",
   "hash": "d899727c1595a3c9c59d66408baee5da95b283ce0866cdb3a4d3b61c98784868"
  }
 ],
 "B18": [
  {
   "input": "5",
   "hash": "2abaca4911e68fa9bfbf3482ee797fd5b9045b841fdff7253557c5fe15de6477"
  },
  {
   "input": "0",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "20",
   "hash": "0f90a83d6efa0e58870635bedb7ca3eff1bdde520d4a98f83c8fec4c6b864611"
  }
 ],
 "B19": [
  {
   "input": "4",
   "hash": "b1a6b87a213c4c9efc48fc20ef99e1d04940f1ed376ff7a302c961550120ec9c"
  },
  {
   "input": "1",
   "hash": "684888c0ebb17f374298b65ee2807526c066094c701bcc7ebbe1c1095f494fc1"
  },
  {
   "input": "7",
   "hash": "3dd95654731a00288f675c9d5811e5bcc2b419f8e9e67fa6edad0d6233c75c72"
  },
  {
   "input": "50",
   "hash": "10a17513fadecdf0b55efaf8709e74aed45b0331b948e8e3bc7b92d9ffe3c225"
  }
 ],
 "B20": [
  {
   "input": "10",
   "hash": "151039f74a1f7b970eef50ddf27400378d9f54208a6429096fef20d65416c84a"
  },
  {
   "input": "1",
   "hash": "933305f987bcf5fb6c250018e35a6eee1528f06013807a4136ec13622909af97"
  },
  {
   "input": "2",
   "hash": "f71998fe363b9c29116c80b5eecf33a2fedca3b6159724384485804b71651029"
  },
  {
   "input": "99999",
   "hash": "fdccd9fd362eec8eb8cfad19acc08372d1c954b4d548c97ea9a199ba620b2f68"
  }
 ],
 "B21": [
  {
   "input": "5\n3 9 1 9 4",
   "hash": "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7"
  },
  {
   "input": "1\n-7",
   "hash": "a770d3270c9dcdedf12ed9fd70444f7c8a95c26cae3cae9bd867499090a2f14b"
  },
  {
   "input": "6\n-5 -2 -9 -1 -3 -4",
   "hash": "1bad6b8cf97131fceab8543e81f7757195fbb1d36b376ee994ad1cf17699c464"
  },
  {
   "input": "4\n1000000 0 0 0",
   "hash": "6cce36d9f8a9e151b100234af75cca89d55bcb94c153f51847debdf1f39cae45"
  }
 ],
 "B22": [
  {
   "input": "hello",
   "hash": "0baf982fcab396fdb1c6d82f8f1eb0d2aea9cdd347fb244cf0b2c748df350069"
  },
  {
   "input": "a",
   "hash": "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb"
  },
  {
   "input": "abc123",
   "hash": "6ffb1ba81f30df5649bfcf654503cf4fa0f14b48d2085bc620889cfe8f031ec1"
  },
  {
   "input": "racecar",
   "hash": "e00f9ef51a95f6e854862eed28dc0f1a68f154d9f75ddd841ab00de6ede9209b"
  }
 ],
 "B23": [
  {
   "input": "5 9",
   "hash": "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7"
  },
  {
   "input": "9 5",
   "hash": "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7"
  },
  {
   "input": "7 7",
   "hash": "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451"
  },
  {
   "input": "-3 -8",
   "hash": "615bdd17c2556f82f384392ea8557f8cc88b03501c759e23093ab0b2a9b5cd48"
  }
 ],
 "B24": [
  {
   "input": "7",
   "hash": "dccc5d01dabcd1c0b9fa89c91e7f4bde603121ee0172b4ff394e6bb30d295e41"
  },
  {
   "input": "1",
   "hash": "ab9b25b3af8b3f8e5cd464ff129ace06983bb9ade1db19529c42200fa44bcfa0"
  },
  {
   "input": "2",
   "hash": "dccc5d01dabcd1c0b9fa89c91e7f4bde603121ee0172b4ff394e6bb30d295e41"
  },
  {
   "input": "99991",
   "hash": "dccc5d01dabcd1c0b9fa89c91e7f4bde603121ee0172b4ff394e6bb30d295e41"
  }
 ],
 "I01": [
  {
   "input": "4",
   "hash": "3c2eb542425939e07927b96f3ef729fa120b460020f287ff1655a6d631969db9"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "9",
   "hash": "ce086110a2fafd4e42a3fa805f42cef2f8a8c7efcf0251f1f58f448f2ee7b5df"
  },
  {
   "input": "5",
   "hash": "ff8c4734ef541e02b902e6187a5531b49ae1926eed53c482868ddcb33386dd2f"
  }
 ],
 "I02": [
  {
   "input": "3",
   "hash": "e88fb8f692ca0c78ad0389a89acd5a0b8c1c0c924d0f0576cc33158f2b1dff67"
  },
  {
   "input": "1",
   "hash": "684888c0ebb17f374298b65ee2807526c066094c701bcc7ebbe1c1095f494fc1"
  },
  {
   "input": "5",
   "hash": "c5653d0ae11db1da0b250b7ac1b96f5428683607c4fba4e2dea5998f9f333820"
  },
  {
   "input": "20",
   "hash": "165b23fdc311feba2ccdfdb08e6b5c5eede8e62337412e49a62be78c62a94123"
  }
 ],
 "I03": [
  {
   "input": "3",
   "hash": "6959422944ed3b97e475fa842c61b1257ac7619f61e6d8355bd5a3dc08908d7a"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "9",
   "hash": "bd985cad29b5ca4c9f962abfe162cedd0b0bda31f74c6ac569ff3df3b7ba1be9"
  },
  {
   "input": "5",
   "hash": "4e68f03ecaddc33c6550ab436cc9a37a4b5466e13b7205b817ca6a89dd18a864"
  }
 ],
 "I04": [
  {
   "input": "2 3\n1 2 3\n4 5 6\n10 20 30\n40 50 60",
   "hash": "92003b49c56b4d5bd3fa90439e87f41b47711059c9bd7d157b36a507f107bf77"
  },
  {
   "input": "1 1\n-5\n5",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "2 2\n1 -1\n-1 1\n1 1\n1 1",
   "hash": "14caaaf2fa5c480ee3136d502d0b6a8ce0f89f362af43564f8235da62e991379"
  },
  {
   "input": "3 1\n1\n2\n3\n10\n20\n30",
   "hash": "d86645cee9c2f595880fd28b497c1dc784a98290cb21a87bb9750167650700cb"
  }
 ],
 "I05": [
  {
   "input": "2 3\n1 2 3\n4 5 6",
   "hash": "5b8e08514b8d311179c76759194b914051776e25eb8c1781a1840abb06ecb806"
  },
  {
   "input": "1 4\n7 8 9 10",
   "hash": "5e342534fc02bb96e69dc7b0edc8186471bb8b9088c828caf639b2a447383122"
  },
  {
   "input": "3 1\n1\n2\n3",
   "hash": "7c8f5059290305cec8323d79521f0353c9ac308b60cb4c1976340d0ce4a121d5"
  },
  {
   "input": "2 2\n1 2\n3 4",
   "hash": "d46e818216a3cb54013abebdcffa4cd0c9bee5cb3ede56e0e6409b68edec70b3"
  }
 ],
 "I06": [
  {
   "input": "3 2\n1 2\n10 20\n5 5",
   "hash": "e26c6f24c770a3c8dc5012e79adaf2eea4ad4bbd0b2d386c50b74916f2dee21b"
  },
  {
   "input": "1 3\n-1 -2 -3",
   "hash": "b2519a1ff19bba77cdef2b1ec54d7f608d00172645ae0d7b70386d9370d8a70e"
  },
  {
   "input": "3 3\n5 5 5\n1 1 13\n0 0 0",
   "hash": "b918e34a455e5e28f02bda56c0ae5cacdcadd5a64d66a355bd4ebb80bb853e8d"
  },
  {
   "input": "2 2\n-5 -5\n-1 -1",
   "hash": "3c27a63d211a5d0cebd0e6c796840871ec1c40a9cafaca1d299a6dfe4710f531"
  }
 ],
 "I07": [
  {
   "input": "hello world from C",
   "hash": "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a"
  },
  {
   "input": "  one   two  ",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "single",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "I08": [
  {
   "input": "banana\na",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "Hello\nl",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "aaaa\nb",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "AbA\nA",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  }
 ],
 "I09": [
  {
   "input": "level",
   "hash": "a25a4a7f6aafb03246a0017df781dce3e832bca14998609e69fd0bd421866a4d"
  },
  {
   "input": "hello",
   "hash": "95e1a3a83ffa5f7958302fa6d9786a9f6e9b79d1ce3063b760680d9b57fa77f2"
  },
  {
   "input": "a",
   "hash": "a25a4a7f6aafb03246a0017df781dce3e832bca14998609e69fd0bd421866a4d"
  },
  {
   "input": "abba",
   "hash": "a25a4a7f6aafb03246a0017df781dce3e832bca14998609e69fd0bd421866a4d"
  }
 ],
 "I10": [
  {
   "input": "3 7",
   "hash": "0f3dc674dd8d130daf7a4bf0637374eabd12ea82744e131857afc1ea90119ada"
  },
  {
   "input": "7 3",
   "hash": "202a2574485b24b97441634b6810c456fdb76614f02bbb1317f000a0fd248467"
  },
  {
   "input": "5 5",
   "hash": "b1766f061523cc0d6619c0d86cf5b6781cfd51553de9f483940e611ce8b8591a"
  },
  {
   "input": "-1 1000000",
   "hash": "c51772eecf2df8e3ddec0359f0ab60e550f6e9ae5bf9f19936777c7ea182995f"
  }
 ],
 "I11": [
  {
   "input": "4\n10 20 30 40",
   "hash": "ad57366865126e55649ecb23ae1d48887544976efea46a48eb5d85a6eeb4d306"
  },
  {
   "input": "1\n-5",
   "hash": "37aa1ccf80e481832b2db282d4d4f895ee1e31219b7d0f6aee8dc8968828341b"
  },
  {
   "input": "5\n1 2 3 4 5",
   "hash": "e629fa6598d732768f7c726b4b621285f9c3b85303900aa912017db7617d8bdb"
  },
  {
   "input": "3\n-10 0 10",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "I12": [
  {
   "input": "pointer",
   "hash": "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451"
  },
  {
   "input": "a",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "helloWorld123",
   "hash": "3fdba35f04dc8c462986c992bcf875546257113072a909c162f7e470e581e278"
  },
  {
   "input": "abcdefghijklmnopqrstuvwxyz",
   "hash": "5f9c4ab08cac7457e9111a30e4664920607ea2c115a1433d7be98e97e64244ca"
  }
 ],
 "I13": [
  {
   "input": "3\nMina 88\nJun 95\nSara 95",
   "hash": "2de4348acf5e38f3c50cbbfac687fa4b6a1805789402ee2f435d41af22becc1e"
  },
  {
   "input": "1\nSolo 50",
   "hash": "855cf5bacd65a78a9fd085a50ad77a48bda1c2529a77c031f456f8cc30bdf5db"
  },
  {
   "input": "4\nA 0\nB 0\nC 100\nD 100",
   "hash": "2162c91657a5134db1830e7f3f5c1b7fd4c5d14d3d051b28ba92c6a93c400886"
  },
  {
   "input": "2\nKim 77\nLee 78",
   "hash": "5e12f1cc81d654fc02fbbf96cd1703b3f6990cb41eeb5709a9d58e3c3b7204ea"
  }
 ],
 "I14": [
  {
   "input": "0 0\n3 4",
   "hash": "9ae1524b324f28bb0f8f05b60edbe1fddb0f26978b716c75b73f83506b32cd4b"
  },
  {
   "input": "1 1\n1 1",
   "hash": "561b2814d3c09e62a92442c946307918f7f63f833c84876c08bd4c406767e53b"
  },
  {
   "input": "-1 -1\n2 3",
   "hash": "9ae1524b324f28bb0f8f05b60edbe1fddb0f26978b716c75b73f83506b32cd4b"
  },
  {
   "input": "0 0\n1 1",
   "hash": "9909ad1ab3ddcc236b8a4850d5363b6ccae09ae0e6d4c8a1e53ae6b34f5a9cb0"
  }
 ],
 "I15": [
  {
   "input": "3\nMina 88\nJun 95\nSara 72",
   "hash": "0d59d37bbf3a8bfc678f6d48a68be86ba41d8728a8f08e2bbc11937c7bb5b3fb"
  },
  {
   "input": "1\nSolo 50",
   "hash": "855cf5bacd65a78a9fd085a50ad77a48bda1c2529a77c031f456f8cc30bdf5db"
  },
  {
   "input": "4\nA 90\nB 90\nC 80\nD 100",
   "hash": "0663c7c9937ed7a98fbb12f7675aea0a7f1770a107912bc4f73e597521b4af95"
  },
  {
   "input": "5\nE 10\nD 20\nC 30\nB 40\nA 50",
   "hash": "903ca65ad3f08710af4d8baeb7b360f75ee8b0b6bd46ef8efa11e60423b8c6a2"
  }
 ],
 "I16": [
  {
   "input": "10",
   "hash": "02d20bbd7e394ad5999a4cebabac9619732c343a4cac99470c03e23ba2bdc2bc"
  },
  {
   "input": "0",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "35",
   "hash": "e25765e06274450504d965dc46cfd1130023e6c622d54e1602b437c83ddb6f3c"
  }
 ],
 "I17": [
  {
   "input": "2 10",
   "hash": "e39eef82f61b21e2e7f762fcc4307358f165757f2e77ec855d6992f7e0191932"
  },
  {
   "input": "5 0",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "0 5",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "10 18",
   "hash": "4ae38a44d132fb606fe125d32a214b6e05b9db70e196c63ec5d369495e258ae9"
  }
 ],
 "I18": [
  {
   "input": "2",
   "hash": "c244ce314aa9b411f9049cf8763f8c8ec0e94e9072ded86ab483633813613bb2"
  },
  {
   "input": "1",
   "hash": "3f56e24f740f28e5fa52ccec2317d314afe4d36de59e1360cadff1f2e6d8f313"
  },
  {
   "input": "3",
   "hash": "69c37dae323bd67df78a4bcc7ea607db24db9b4547c752669a4caab1b116feae"
  },
  {
   "input": "10",
   "hash": "dbd75540ed5051a89575507e66365178eec5a1ab33068b5519be7036c1260d8b"
  }
 ],
 "I19": [
  {
   "input": "5\n5 2 9 1 7",
   "hash": "b46ed99a1791770aa12c0befae8b1f8389325ab06b5ba03955716a7bd1059de0"
  },
  {
   "input": "1\n42",
   "hash": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
  },
  {
   "input": "6\n3 3 2 2 1 1",
   "hash": "367864aec40cbbe2ae06e837f0be66601bd57c60b7c71853a658014b2455e471"
  },
  {
   "input": "5\n-1 -5 0 5 1",
   "hash": "0e4e6043eb1cabd938884d1ce6199237055925071f8bcc87211ad8d1eeedc93d"
  }
 ],
 "I20": [
  {
   "input": "5\n10 20 30 40 50\n30",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "5\n10 20 30 40 50\n35",
   "hash": "1bad6b8cf97131fceab8543e81f7757195fbb1d36b376ee994ad1cf17699c464"
  },
  {
   "input": "1\n7\n7",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "6\n-10 -5 0 5 10 15\n-10",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  }
 ],
 "I21": [
  {
   "input": "7\n3 1 3 2 1 5 2",
   "hash": "a5a7e901900ae4d61741be33fa706d42ce4af2b85fe2f92a3da9e3331543f7fb"
  },
  {
   "input": "1\n9",
   "hash": "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7"
  },
  {
   "input": "5\n5 5 5 5 5",
   "hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d"
  },
  {
   "input": "6\n-1 0 -1 0 1 -2",
   "hash": "147d2941da107431bce68ede8449d7570b244a50415a6a79909942c9bfa13d3e"
  }
 ],
 "I22": [
  {
   "input": "4\n10 20 30 40",
   "hash": "ad57366865126e55649ecb23ae1d48887544976efea46a48eb5d85a6eeb4d306"
  },
  {
   "input": "1\n-5",
   "hash": "37aa1ccf80e481832b2db282d4d4f895ee1e31219b7d0f6aee8dc8968828341b"
  },
  {
   "input": "5\n1 2 3 4 5",
   "hash": "e629fa6598d732768f7c726b4b621285f9c3b85303900aa912017db7617d8bdb"
  },
  {
   "input": "3\n-10 0 10",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "I23": [
  {
   "input": "C is fun to learn",
   "hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d"
  },
  {
   "input": "hello",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "  spaced   out  words ",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "I24": [
  {
   "input": "4\nMina 80\nJun 60\nSara 90\nLeo 70",
   "hash": "33e123c0a1b8bafd3127861ea12e25ee7deafb2bec9c769d460effd86716fe6b"
  },
  {
   "input": "1\nSolo 50",
   "hash": "a6db480094950db2d05e772472f669cdee70c7fe22fe107a3cb97891424bbd19"
  },
  {
   "input": "3\nA 90\nB 90\nC 90",
   "hash": "2e70d7238a20934f7a8a145e8750ee44d6e043a7a8c9b3a1a0979d640e62af8c"
  },
  {
   "input": "4\nA 100\nB 0\nC 50\nD 50",
   "hash": "0b48283ea9c76f5eb11cd192699ce042c563f7ad468caf30d0d4c5dee94fdb79"
  }
 ],
 "A01": [
  {
   "input": "5\n10 20 30 40 50",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "1\n7",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "4\n-10 -20 -30 -40",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "6\n1 1 1 1 1 100",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  }
 ],
 "A02": [
  {
   "input": "Hello\nWorld",
   "hash": "872e4e50ce9990d8b041330c47c9ddd11bec6b503ae9386a99da8584e9bb12c4"
  },
  {
   "input": "a\nb",
   "hash": "fb8e20fc2e4c3f248c60c39bd652f3c1347298bb977b8b4d5903b85055620603"
  },
  {
   "input": "C\nProgramming",
   "hash": "ba897dc715a5c95ebd4db39d5311f47f5da1adbc169b9faa978e6642f133ae9d"
  },
  {
   "input": "123\n456",
   "hash": "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92"
  }
 ],
 "A03": [
  {
   "input": "5 3 9 1 0",
   "hash": "42884b5cc67d93a598ed572f19dc4a15172bb90282b18ea75eaa8c7c3e49aa11"
  },
  {
   "input": "0",
   "hash": "4e976ccf5df03e055dbabfeca20c6a6129f35053afe9c1810e55f61ec423a2b4"
  },
  {
   "input": "-5 -1 -9 0",
   "hash": "1a5afbeff07b6312416c05a4992117a40b502da588286ad40d5d6e1a85684d7c"
  },
  {
   "input": "1000000 0",
   "hash": "79cf0f9a6f2523c3b2a23db518db612c74ffded6cf348f629688f225521e8b24"
  }
 ],
 "A04": [
  {
   "input": "5\n1 2 3 4 5",
   "hash": "361927c16c884a3f3d03a4c2de4393d852df06855b4b86ba8529fccafdfdbf66"
  },
  {
   "input": "1\n42",
   "hash": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
  },
  {
   "input": "4\n-1 -2 -3 -4",
   "hash": "bf6e064634bf80fcd8c88858d24c4cee095ea078eae8a4e75748cd24a71da5dc"
  },
  {
   "input": "10\n1 2 3 4 5 6 7 8 9 10",
   "hash": "498cab76a561483f40c2fbf50301c0afb97c32a0a6a33bd90bfaa2802390d26b"
  }
 ],
 "A05": [
  {
   "input": "7\npush 1\npush 2\npush 3\nprint\nremove 2\nprint\nremove 9",
   "hash": "9fb664ac93427ca328d4281e84d40a9c88516afb990ff9b156915f432d343474"
  },
  {
   "input": "4\nprint\npush 5\nremove 5\nprint",
   "hash": "900a15014e6ce17418e6f46296fb9463e7987f3b6785d030add13d7d12f85728"
  },
  {
   "input": "6\npush 1\npush 1\npush 2\nremove 1\nprint\nprint",
   "hash": "ea9a61a39eb4cd9cb17f60d54815295fcac3df0eb108c2bbbd8146d46f5c1d36"
  },
  {
   "input": "5\npush -3\npush 0\nprint\nremove -3\nprint",
   "hash": "104e20f360eee0bbd5d9d7f2eb1dbd0efb2006cc69357e477a2335261d762c88"
  }
 ],
 "A06": [
  {
   "input": "({[]})",
   "hash": "ec654fac9599f62e79e2706abef23dfb7c07c08185aa86db4d8695f0b718d1b3"
  },
  {
   "input": "([)]",
   "hash": "f1234d75178d892a133a410355a5a990cf75d2f33eba25d575943d4df632f3a4"
  },
  {
   "input": "(((",
   "hash": "f1234d75178d892a133a410355a5a990cf75d2f33eba25d575943d4df632f3a4"
  },
  {
   "input": ")(",
   "hash": "f1234d75178d892a133a410355a5a990cf75d2f33eba25d575943d4df632f3a4"
  }
 ],
 "A07": [
  {
   "input": "7\npush 10\npush 20\npop\nsize\npop\npop\nsize",
   "hash": "51fda545b5bbb037008678a5917676e99b3f030c3b13d9224c9a55684efd854c"
  },
  {
   "input": "3\npop\nsize\npush 1",
   "hash": "b6736cf1af0c7da107efc25739d4de82d0b4e7b2ff7da85a9491ee5b566e0471"
  },
  {
   "input": "6\npush 1\npush 2\npush 3\npop\npop\nsize",
   "hash": "8500f9d95894dcdb0d91cffcf387bf95b9e850404da1a3d7295478a93cac08d2"
  },
  {
   "input": "2\nsize\npop",
   "hash": "3f839483b85963d1ca06c360c1df1bc13f8286a26330650e8f68d76b6a86f82f"
  }
 ],
 "A08": [
  {
   "input": "13",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "0",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "255",
   "hash": "2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3"
  },
  {
   "input": "2147483647",
   "hash": "eb1e33e8a81b697b75855af6bfcdbcbf7cbbde9f94962ceaec1ed8af21f5a50f"
  }
 ],
 "A09": [
  {
   "input": "13",
   "hash": "36ab771eba23f49d7ae43af88c601f3de8fccb201250906a4085444ae765f2db"
  },
  {
   "input": "0",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "1024",
   "hash": "e476a1537b03d06db3ffffdbe4ac07a137333c5f6ef58d7375a4238751d7c3d8"
  }
 ],
 "A10": [
  {
   "input": "13 10",
   "hash": "e1565b70fdba53141681f89baa8e2e5487bc5c1aeaf6857b06ea05901a220354"
  },
  {
   "input": "0 0",
   "hash": "900a15014e6ce17418e6f46296fb9463e7987f3b6785d030add13d7d12f85728"
  },
  {
   "input": "1048575 0",
   "hash": "1995ffc12d542c5c8241d4e65740aec4ac4fe3c9108d5857a64b641614b160ea"
  },
  {
   "input": "5 5",
   "hash": "f92e306fd35fc9fbd376d4c263e32e3278fa44a43e29fea80fe8a08efa6896cb"
  }
 ],
 "A11": [
  {
   "input": "* 6 7",
   "hash": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
  },
  {
   "input": "/ 7 2",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "+ -5 5",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  },
  {
   "input": "- 3 10",
   "hash": "a770d3270c9dcdedf12ed9fd70444f7c8a95c26cae3cae9bd867499090a2f14b"
  }
 ],
 "A12": [
  {
   "input": "desc\n5\n3 1 4 1 5",
   "hash": "846f48a31ff4bfb79202faf6263310f213ae74e0e5902b4da55b132e102a5495"
  },
  {
   "input": "asc\n5\n3 1 4 1 5",
   "hash": "822e34de9e5bb47dbf3f42c92f6b27c93aa2ed143fcd3e22881ef9ecf6375f90"
  },
  {
   "input": "asc\n1\n42",
   "hash": "73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049"
  },
  {
   "input": "desc\n6\n-1 -5 0 5 1 -5",
   "hash": "1737210c27bd306bfbabb1d340420a2162e122a6fcc38d32fca450ed31122280"
  }
 ],
 "A13": [
  {
   "input": "4\nINFO start\nERROR disk full\nINFO ok\nERROR timeout",
   "hash": "73c6486e6a5c1897d40af5c75219b5e5310df7ce20f20d63559be25a28053341"
  },
  {
   "input": "1\nERROR only",
   "hash": "020a7c91e30725bb191818987340dec6040aff93923840de685e1e1d7b3d071a"
  },
  {
   "input": "3\nINFO a\nWARN b\nINFO c",
   "hash": "bb0c065ba93dfb8ca17e45bacaaa5527557adcb4c813b3432731d78f8d92d664"
  },
  {
   "input": "2\nERRORS not error\nERROR real",
   "hash": "04412575067f0bdb6722e31a7ee45744cc1ecf2dfacec4cfbfa70cfd364bb7e2"
  }
 ],
 "A14": [
  {
   "input": "3\nMina,80\nJun,95\nSara,70",
   "hash": "10b2a12348500af6dfb925fd93fe669a1277c5de1271f1799b82f637f77db9f7"
  },
  {
   "input": "1\nSolo,50",
   "hash": "f90c4b6e20ddfc127a2339021ff606cb4993977ff7a15c8bd5a7ee8502010cf9"
  },
  {
   "input": "4\nA,100\nB,100\nC,0\nD,50",
   "hash": "7e43325e4008388a2851593384c6669b6a49711d8479a1ae8038adf8e5be862b"
  },
  {
   "input": "2\nKim,33\nLee,66",
   "hash": "9d1cb394271a85568be080dab5f1f4ce8886f9566b0fb4addcba01b84b3ab608"
  }
 ],
 "A15": [
  {
   "input": "4\n7 -2 15 3",
   "hash": "07db4205884c2bbc85825ebeb5b672bef3593d85eb1e20ae9e6b3e161f5f85c6"
  },
  {
   "input": "1\n-9",
   "hash": "9584779707fddc0ba6d3a650f6e5cbfac617a1f594a7ef3060d28014eba32a09"
  },
  {
   "input": "5\n1 2 3 4 5",
   "hash": "1faa371eb5a5aca4473a3cc92f2e10395ee0788d9571e876a12950d1736aac34"
  },
  {
   "input": "3\n-1000000 0 1000000",
   "hash": "fe48324153f714225d444ba250378918d50c6367789527ffb9cc6d4749047ced"
  }
 ],
 "A16": [
  {
   "input": "4 1260\n10 50 100 500",
   "hash": "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683"
  },
  {
   "input": "3 7\n1 3 4",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "1 5\n1",
   "hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d"
  },
  {
   "input": "5 999\n1 5 10 50 100",
   "hash": "9400f1b21cb527d7fa3d3eabba93557a18ebe7a2ca4e471cfe5e4c5b4ca7f767"
  }
 ],
 "A17": [
  {
   "input": "5",
   "hash": "2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "2",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "60",
   "hash": "b18668a9e6c35131a3b8e63a064fd9054580d57b524bcc86a82257d8b8c060f7"
  }
 ],
 "A18": [
  {
   "input": "3 5\n2 3\n3 4\n4 5",
   "hash": "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451"
  },
  {
   "input": "1 10\n5 100",
   "hash": "ad57366865126e55649ecb23ae1d48887544976efea46a48eb5d85a6eeb4d306"
  },
  {
   "input": "4 10\n3 4\n4 5\n5 6\n6 7",
   "hash": "6b51d431df5d7f141cbececcf79edf3dd861c3b4069f0b11661a3eefacbba918"
  },
  {
   "input": "3 1\n2 10\n3 10\n4 10",
   "hash": "5feceb66ffc86f38d952786c6d696c79c2dbc239dd4e91b46729d73a27fb57e9"
  }
 ],
 "A19": [
  {
   "input": "4",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "1",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "8",
   "hash": "8241649609f88ccd2a0a5b233a07a538ec313ff6adf695aa44a969dbca39f67d"
  },
  {
   "input": "10",
   "hash": "68c6c6e9ad314d1a5c4d647cfb6ed84265e47cbc2a05a54fb58ae74c0085ef29"
  }
 ],
 "A20": [
  {
   "input": "5 5 1\n1 2\n1 3\n2 4\n3 4\n4 5",
   "hash": "2deb4db564eb7bf637bbcd3cf2d964639e63825caaa233dd8d759708b272dd55"
  },
  {
   "input": "3 0 2",
   "hash": "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35"
  },
  {
   "input": "4 3 4\n1 2\n2 3\n3 4",
   "hash": "8207c669bc74fbb4cb81981f5268d8c81d7bd5aff2c098413c4e9a46d0c73451"
  },
  {
   "input": "6 4 1\n1 2\n1 3\n5 6\n2 3",
   "hash": "7c8f5059290305cec8323d79521f0353c9ac308b60cb4c1976340d0ce4a121d5"
  }
 ],
 "A21": [
  {
   "input": "6 3\n1 2\n2 3\n4 5",
   "hash": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce"
  },
  {
   "input": "1 0",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "5 4\n1 2\n2 3\n3 4\n4 5",
   "hash": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
  },
  {
   "input": "5 0",
   "hash": "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d"
  }
 ],
 "A22": [
  {
   "input": "2+3*4",
   "hash": "8527a891e224136950ff32ca212b45bc93f69fbb801c3b1ebedac52775f99e61"
  },
  {
   "input": "(2+3)*4",
   "hash": "f5ca38f748a1d6eaf726b8a42fb575c3c71f1864a8143301782de13da2d9202b"
  },
  {
   "input": "10-2*3+8/4",
   "hash": "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683"
  },
  {
   "input": "-5+3*(2-4)",
   "hash": "2e42a91d2375f9a3afce88f766b097488c5ab1f5926798f59892394b77abdd5c"
  }
 ],
 "A23": [
  {
   "input": "apple banana apple orange banana apple",
   "hash": "73e1d89ecc8e9068682984996bbcc86129efda6af8e0bfca16c9faf9d792c502"
  },
  {
   "input": "one",
   "hash": "a16fbedb291b7303d5e0be4a9559f33e9d24221a0a086cad4367a03f8d821da8"
  },
  {
   "input": "a b a b c",
   "hash": "cde7347338c922ea3bc542b12aa05b0871cdcbf24ac61966f89664f4c6ad07ea"
  },
  {
   "input": "x y y x z",
   "hash": "17b38de86d9a29a5614d4d7d93f8c1c93a9ff547f16880d35c6f8853b4082e60"
  }
 ],
 "A24": [
  {
   "input": "2024-01-01",
   "hash": "6a00dfc1dc867e8454c2c8856e1512d9bf02a76710e3411c0972aec886c76c61"
  },
  {
   "input": "2000-01-01",
   "hash": "dbe35c7363c2f7ec747b902fb240907fc58ae00b98f107be2d4c7b9cd7f6226e"
  },
  {
   "input": "1900-01-01",
   "hash": "6a00dfc1dc867e8454c2c8856e1512d9bf02a76710e3411c0972aec886c76c61"
  },
  {
   "input": "2023-12-25",
   "hash": "6a00dfc1dc867e8454c2c8856e1512d9bf02a76710e3411c0972aec886c76c61"
  }
 ]
};
