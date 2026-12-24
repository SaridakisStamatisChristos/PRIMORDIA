// Exact subset counts for <=96 sign flips. Compile with GCC or Clang.
#include <algorithm>
#include <cmath>
#include <iostream>
#include <iomanip>
#include <vector>
int main(){
    std::vector<int> d;
    int x,total=0,sum=0;
    while(std::cin>>x){sum+=x; total+=std::abs(x); d.push_back(std::abs(x));}
    if(d.empty() || d.size()>96)return 1;
    if(!sum){std::cout<<1;return 0;}
    std::sort(d.begin(),d.end());
    int limit=(total-std::abs(sum))/2;
    std::vector<__uint128_t> a(limit+1);
    a[0]=1;
    int top=0;
    for(int v:d){
        top=std::min(limit,top+v);
        for(int i=top;i>=v;--i)a[i]+=a[i-v];
    }
    __uint128_t n=0;
    for(auto count:a)n+=count;
    std::cout<<std::setprecision(16)<<std::ldexp((long double)n,1-int(d.size()));
}
